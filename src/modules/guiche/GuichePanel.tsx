import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { api } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import {
  Search,
  CheckCircle2,
  AlertTriangle,
  UserCheck,
  Package,
  CheckCheck,
  QrCode,
  CreditCard,
  Copy,
  PlusCircle,
  X,
} from 'lucide-react';
import { isValidCpf, formatCpf, cleanCpf } from '../../utils/cpf';
import { useNavigate } from 'react-router-dom';
import { Layout } from '../../components/layout/Layout';
import { INSTITUTION, getCategoryLabel } from '../../utils/constants';
import {
  PagTesouroPaymentModal,
  CheckoutGuideItem,
} from '../../components/payment/PagTesouroPaymentModal';

interface TicketReadyResponseDTO {
  referenceNumber?: number;
  itemId: string;
  orderId: string;
  productTitle: string;
  quantity: number;
  totalAmount: number;
  buyerName: string;
  buyerCpf: string;
  buyerType: 'STUDENT' | 'GUEST';
  paidAt: string;
  category?: string;
  categoryDisplayName?: string;
  productColor?: string;
}

interface ProductItem {
  referenceNumber?: number;
  id: string;
  orderId?: string;
  productName: string;
  paidAt: string;
  quantity?: number;
  totalAmount?: number;
  status: 'PAID' | 'EXCHANGED';
  category?: string;
  categoryDisplayName?: string;
  productColor?: string;
}

interface StudentExchangeData {
  name: string;
  cpf: string;
  buyerType?: 'STUDENT' | 'GUEST';
  items: ProductItem[];
}

interface ProductOption {
  id: number | string;
  title: string;
  price: number;
  category: string;
  categoryDisplayName?: string;
  color?: string;
  codeService: string;
}

export function GuichePanel() {
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [searchMode, setSearchMode] = useState<'CPF' | 'ITEM_ID'>('CPF');
  const [cpfInput, setCpfInput] = useState('');
  const [itemIdInput, setItemIdInput] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [studentData, setStudentData] = useState<StudentExchangeData | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [exchangingId, setExchangingId] = useState<string | null>(null);
  const [isBatchExchanging, setIsBatchExchanging] = useState(false);

  // Estados para Venda Presencial no Balcão
  const [isBalcaoSaleModalOpen, setIsBalcaoSaleModalOpen] = useState(false);
  const [availableProducts, setAvailableProducts] = useState<ProductOption[]>([]);
  const [selectedProductId, setSelectedProductId] = useState<string>('');
  const [saleQuantity, setSaleQuantity] = useState<number>(1);
  const [saleBuyerName, setSaleBuyerName] = useState<string>('');
  const [saleBuyerCpf, setSaleBuyerCpf] = useState<string>('');
  const [isGeneratingSale, setIsGeneratingSale] = useState(false);
  const [saleCheckoutGuides, setSaleCheckoutGuides] = useState<CheckoutGuideItem[]>([]);
  const [saleOrderId, setSaleOrderId] = useState<string | null>(null);
  const [isSalePaymentModalOpen, setIsSalePaymentModalOpen] = useState(false);

  // Carrega produtos para a venda presencial
  useEffect(() => {
    api<ProductOption[]>('/product?activeOnly=true')
      .then((data) => {
        if (Array.isArray(data)) {
          setAvailableProducts(data);
          if (data.length > 0) setSelectedProductId(String(data[0].id));
        }
      })
      .catch(() => {});
  }, []);

  const handleCpfChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawValue = e.target.value;
    const formatted = formatCpf(rawValue);
    setCpfInput(formatted);

    const numericOnly = cleanCpf(rawValue);
    if (numericOnly.length === 11) {
      if (!isValidCpf(numericOnly)) {
        setErrorMessage('Dígitos verificadores do CPF inválidos.');
      } else {
        setErrorMessage('');
      }
    } else {
      if (errorMessage && errorMessage.includes('CPF')) {
        setErrorMessage('');
      }
    }
  };

  // Consulta produtos adquiridos pelo CPF ou UUID
  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setErrorMessage('');

    if (searchMode === 'CPF') {
      const cpf = cleanCpf(cpfInput);
      if (cpf.length !== 11) {
        setErrorMessage('Digite os 11 dígitos do CPF para consultar.');
        return;
      }
      if (!isValidCpf(cpf)) {
        setErrorMessage('CPF informado possui dígitos verificadores inválidos.');
        return;
      }

      setIsSearching(true);
      try {
        const tickets = await api<TicketReadyResponseDTO[]>(`/orders/tickets?cpf=${cpf}`);

        if (!tickets || tickets.length === 0) {
          setStudentData(null);
          setErrorMessage('Nenhum tíquete pago pendente de entrega localizado para este CPF.');
          toast.warning('Nenhum tíquete pendente encontrado.');
          return;
        }

        const firstTicket = tickets[0];
        setStudentData({
          name: firstTicket.buyerName || 'Contribuinte / Aluno',
          cpf: firstTicket.buyerCpf || cpf,
          buyerType: firstTicket.buyerType,
          items: tickets.map((t) => ({
            referenceNumber: t.referenceNumber,
            id: t.itemId,
            orderId: t.orderId,
            productName: t.productTitle,
            quantity: t.quantity,
            totalAmount: t.totalAmount,
            paidAt: t.paidAt,
            status: 'PAID',
            category: t.category,
            categoryDisplayName: t.categoryDisplayName,
            productColor: t.productColor,
          })),
        });
        toast.success(
          `${tickets.length} tíquete(s) de ${firstTicket.buyerName || 'Contribuinte'} localizado(s).`
        );
      } catch (err: any) {
        setStudentData(null);
        setErrorMessage(err.message || 'Nenhum tíquete em aberto localizado para este CPF.');
        toast.warning('Nenhum tíquete pendente encontrado.');
      } finally {
        setIsSearching(false);
      }
    } else {
      const trimmedId = itemIdInput.trim().replace(/^#/, '');
      const uuidRegex =
        /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;
      const refRegex = /^\d+$/;

      if (!uuidRegex.test(trimmedId) && !refRegex.test(trimmedId)) {
        setErrorMessage(
          'Informe um identificador válido: número de referência numérico (ex: 100234) ou UUID completo de 36 caracteres.'
        );
        return;
      }

      setIsSearching(true);
      try {
        const ticket = await api<TicketReadyResponseDTO>(`/orders/items/${trimmedId}`);
        setStudentData({
          name: ticket.buyerName || 'Contribuinte / Aluno',
          cpf: ticket.buyerCpf || '',
          buyerType: ticket.buyerType,
          items: [
            {
              referenceNumber: ticket.referenceNumber,
              id: ticket.itemId,
              orderId: ticket.orderId,
              productName: ticket.productTitle,
              quantity: ticket.quantity,
              totalAmount: ticket.totalAmount,
              paidAt: ticket.paidAt,
              status: 'PAID',
              category: ticket.category,
              categoryDisplayName: ticket.categoryDisplayName,
              productColor: ticket.productColor,
            },
          ],
        });
        const refText = ticket.referenceNumber
          ? `#${ticket.referenceNumber}`
          : `#${ticket.itemId.slice(0, 8)}`;
        toast.success(`Tíquete ${refText} validado para entrega!`);
      } catch (err: any) {
        setStudentData(null);
        setErrorMessage(err.message || 'Tíquete não encontrado ou já baixado.');
        toast.warning('Tíquete inválido ou já entregue.');
      } finally {
        setIsSearching(false);
      }
    }
  };

  // Baixa e entrega física unitária da ficha de papel
  const handleExchange = async (itemId: string, itemTitle: string) => {
    setExchangingId(itemId);
    try {
      await api<void>(`/orders/items/${itemId}/exchange`, {
        method: 'PUT',
      });

      if (studentData) {
        const updatedItems = studentData.items.map((item) =>
          item.id === itemId ? { ...item, status: 'EXCHANGED' as const } : item
        );

        setStudentData({
          ...studentData,
          items: updatedItems.filter((item) => item.status !== 'EXCHANGED'),
        });
      }

      toast.success(`Ficha física de "${itemTitle}" entregue com sucesso!`);
    } catch (err: any) {
      toast.error(err.message || 'Falha ao processar baixa no guichê.');
    } finally {
      setExchangingId(null);
    }
  };

  // Baixa em lote de todos os tíquetes ativos
  const handleBatchExchange = async () => {
    if (!studentData) return;
    const paidItems = studentData.items.filter((i) => i.status === 'PAID');
    if (paidItems.length === 0) return;

    toast.confirm({
      title: 'Confirmar Entrega de Fichas Físicas?',
      message: `Deseja registrar a entrega de todos os ${paidItems.length} tíquetes ativos para ${studentData.name}?`,
      confirmText: 'Confirmar Entrega em Lote',
      cancelText: 'Cancelar',
      onConfirm: async () => {
        setIsBatchExchanging(true);
        try {
          await api<any>('/orders/items/exchange', {
            method: 'PUT',
            body: JSON.stringify({ itemIds: paidItems.map((i) => i.id) }),
          });

          setStudentData({
            ...studentData,
            items: [],
          });

          toast.success(`Todas as ${paidItems.length} fichas físicas foram entregues!`);
        } catch (err: any) {
          toast.error(err.message || 'Falha ao processar entrega em lote.');
        } finally {
          setIsBatchExchanging(false);
        }
      },
    });
  };

  // Inicia Venda Presencial no Balcão com geração de QR Code PagTesouro na hora
  const handleStartPresentialSale = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProductId || saleQuantity < 1) {
      toast.error('Selecione um produto e quantidade válida.');
      return;
    }
    const cleanBuyerCpf = cleanCpf(saleBuyerCpf);
    if (!cleanBuyerCpf || cleanBuyerCpf.length !== 11) {
      toast.error('O CPF do pagador é obrigatório para a venda presencial.');
      return;
    }
    if (!isValidCpf(cleanBuyerCpf)) {
      toast.error('CPF informado possui dígitos verificadores inválidos.');
      return;
    }
    const trimmedBuyerName = saleBuyerName.trim();
    if (!trimmedBuyerName) {
      toast.error('O nome completo do pagador é obrigatório para a venda presencial.');
      return;
    }

    setIsGeneratingSale(true);
    try {
      // Cria o pedido no backend
      const orderPayload = {
        itemsList: [{ productId: Number(selectedProductId), quantity: saleQuantity }],
        contributorName: trimmedBuyerName,
        contributorCpf: cleanBuyerCpf,
      };

      const orderData = await api<{ id: string }>('/orders', {
        method: 'POST',
        body: JSON.stringify(orderPayload),
      });

      // Gera checkout imediato
      const checkoutResponse = await api<CheckoutGuideItem | CheckoutGuideItem[]>(
        `/payments/checkout/${orderData.id}`,
        {
          method: 'POST',
          body: JSON.stringify({ isMobile: false }),
        }
      );

      const guidesList = Array.isArray(checkoutResponse)
        ? checkoutResponse
        : [checkoutResponse];

      setSaleOrderId(orderData.id);
      setSaleCheckoutGuides(guidesList);
      setIsBalcaoSaleModalOpen(false);
      setIsSalePaymentModalOpen(true);
      toast.success('Cobrança presencial gerada. Apresente o QR Code ao titular!');
    } catch (err: any) {
      toast.error(err.message || 'Erro ao gerar venda presencial.');
    } finally {
      setIsGeneratingSale(false);
    }
  };

  return (
    <Layout>
      <div className="space-y-6 animate-fade-in max-w-5xl mx-auto">
        {/* CABEÇALHO DO GUICHÊ */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 neo-card border-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-neo-yellow border-3 border-neo-dark flex items-center justify-center text-neo-dark shadow-neo-xs">
              <UserCheck className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-heading font-bold text-xl text-neo-dark tracking-tight">
                  Balcão da Tesouraria • Entrega de Fichas
                </h1>
                <span className="neo-badge bg-emerald-100 text-emerald-950 border-emerald-950">
                  Operador: {[user?.name, user?.lastName].filter(Boolean).join(' ') || 'Admin'}
                </span>
              </div>
              <p className="text-xs font-mono text-slate-500 mt-0.5">
                {INSTITUTION.shortName} • {INSTITUTION.sector}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsBalcaoSaleModalOpen(true)}
              className="neo-btn bg-neo-brand text-white text-xs py-2.5 px-4 flex items-center gap-1.5 shadow-neo-xs cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Venda Presencial no Balcão</span>
            </button>

            <button
              onClick={() => navigate('/admin')}
              className="neo-btn bg-white hover:bg-slate-100 text-xs py-2.5 px-4 flex items-center gap-1.5"
            >
              <Package className="w-4 h-4 text-neo-brand" />
              <span>Central Admin</span>
            </button>
          </div>
        </div>

        {/* ÁREA DE CONSULTA POR CPF OU UUID DO TÍQUETE */}
        <div className="neo-card p-6 bg-white border-3 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-heading font-bold text-base text-neo-dark flex items-center gap-2">
                <Search className="w-5 h-5 text-neo-accent" /> Validação para Entrega de Ficha Física
              </h2>
              <p className="text-xs text-slate-600 font-sans mt-0.5">
                Solicite o CPF no balcão para listar os tíquetes adquiridos e realizar a baixa física.
              </p>
            </div>

            <div className="flex border-2 border-neo-dark bg-slate-100 p-0.5 self-start">
              <button
                type="button"
                onClick={() => {
                  setSearchMode('CPF');
                  setErrorMessage('');
                }}
                className={`px-3 py-1.5 text-xs font-heading font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                  searchMode === 'CPF' ? 'bg-neo-dark text-white' : 'text-neo-dark hover:bg-white'
                }`}
              >
                <CreditCard className="w-3.5 h-3.5" /> Consulta por CPF
              </button>
              <button
                type="button"
                onClick={() => {
                  setSearchMode('ITEM_ID');
                  setErrorMessage('');
                }}
                className={`px-3 py-1.5 text-xs font-heading font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                  searchMode === 'ITEM_ID'
                    ? 'bg-neo-dark text-white'
                    : 'text-neo-dark hover:bg-white'
                }`}
              >
                <QrCode className="w-3.5 h-3.5" /> Código de Referência ou UUID
              </button>
            </div>
          </div>

          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              {searchMode === 'CPF' ? (
                <input
                  type="text"
                  value={cpfInput}
                  onChange={handleCpfChange}
                  maxLength={14}
                  placeholder="Informe o CPF do aluno (000.000.000-00)"
                  className="neo-input neo-input-icon font-mono text-base font-bold tracking-wider"
                  autoFocus
                />
              ) : (
                <input
                  type="text"
                  value={itemIdInput}
                  onChange={(e) => {
                    setItemIdInput(e.target.value);
                    setErrorMessage('');
                  }}
                  placeholder="Informe o número de referência (ex: #100234) ou UUID do tíquete"
                  className="neo-input neo-input-icon font-mono text-xs font-bold tracking-wide"
                  autoFocus
                />
              )}
              <Search className="w-5 h-5 absolute left-3.5 top-3.5 text-slate-400" />
            </div>

            <button
              type="submit"
              disabled={isSearching}
              className="neo-btn-primary py-3 px-8 text-xs tracking-wider cursor-pointer"
            >
              {isSearching
                ? 'Consultando...'
                : searchMode === 'CPF'
                  ? 'Consultar Tíquetes do CPF'
                  : 'Validar Tíquete'}
            </button>
          </form>

          {errorMessage && (
            <div className="p-3 bg-rose-50 border-2 border-rose-950 text-rose-950 text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}
        </div>

        {/* BENEFICIÁRIO LOCALIZADO */}
        {studentData && (
          <div className="neo-card p-6 bg-white border-3 space-y-6 animate-fade-in">
            {/* Header com dados do Aluno */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b-3 border-neo-dark">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-neo-brand text-white border-2 border-neo-dark font-heading font-bold text-xl flex items-center justify-center">
                  {studentData.name.charAt(0)}
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-[10px] font-mono uppercase font-bold text-slate-500">
                      Titular Identificado
                    </span>
                    {studentData.buyerType && (
                      <span
                        className={`px-2 py-0.2 text-[10px] font-mono font-bold border ${
                          studentData.buyerType === 'STUDENT'
                            ? 'bg-blue-100 text-blue-900 border-blue-950'
                            : 'bg-amber-100 text-amber-900 border-amber-950'
                        }`}
                      >
                        {studentData.buyerType === 'STUDENT'
                          ? 'Aluno / Servidor'
                          : 'Visitante'}
                      </span>
                    )}
                  </div>
                  <h3 className="font-heading font-bold text-lg text-neo-dark leading-tight">
                    {studentData.name}
                  </h3>
                  {studentData.cpf && (
                    <span className="text-xs font-mono text-slate-600">
                      CPF: {formatCpf(studentData.cpf)}
                    </span>
                  )}
                </div>
              </div>

              {studentData.items.filter((i) => i.status === 'PAID').length > 1 && (
                <button
                  onClick={handleBatchExchange}
                  disabled={isBatchExchanging}
                  className="neo-btn bg-neo-yellow hover:bg-neo-yellow-hover text-neo-dark py-2 px-4 text-xs flex items-center gap-1.5 shadow-neo-xs cursor-pointer"
                >
                  <CheckCheck className="w-4 h-4" /> Entregar Todas as Fichas
                </button>
              )}
            </div>

            {/* Lista de Fichas Físicas a Entregar */}
            <div>
              <div className="flex justify-between items-center mb-3">
                <h4 className="font-heading font-bold text-sm text-neo-dark">
                  Tíquetes Pagos Aptos para Entrega Física
                </h4>
                <span className="neo-badge bg-emerald-100 text-emerald-950 border-emerald-950">
                  {studentData.items.filter((i) => i.status === 'PAID').length} fichas pendentes
                </span>
              </div>

              {studentData.items.filter((item) => item.status === 'PAID').length === 0 ? (
                <div className="p-8 bg-slate-50 border-2 border-dashed border-slate-300 text-center space-y-2">
                  <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                  <h5 className="font-heading font-bold text-sm text-neo-dark">
                    Nenhuma ficha pendente de entrega
                  </h5>
                  <p className="text-xs text-slate-600 font-sans">
                    Todas as refeições deste titular já foram baixadas e as fichas físicas foram
                    entregues.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr className="border-b-3 border-neo-dark text-left bg-slate-100 text-xs font-heading font-bold">
                        <th className="p-3">Refeição / Tíquete</th>
                        <th className="p-3">Data de Pagamento</th>
                        <th className="p-3">Identificador / Ref.</th>
                        <th className="p-3 text-right">Ação</th>
                      </tr>
                    </thead>
                    <tbody>
                      {studentData.items
                        .filter((item) => item.status === 'PAID')
                        .map((item) => (
                          <tr
                            key={item.id}
                            className="border-b border-slate-200 hover:bg-emerald-50/50 transition-colors"
                          >
                            <td className="p-3">
                              <div className="flex items-center gap-2">
                                {item.productColor && (
                                  <span
                                    className="w-3.5 h-3.5 rounded-full border border-neo-dark shrink-0"
                                    style={{ backgroundColor: item.productColor }}
                                    title={`Ficha cor: ${item.productColor}`}
                                  />
                                )}
                                <div>
                                  <div className="flex items-center gap-1.5 flex-wrap">
                                    <span className="font-bold text-sm text-neo-dark">
                                      {item.productName}
                                    </span>
                                    {item.categoryDisplayName && (
                                      <span className="text-[10px] font-mono font-bold bg-slate-100 border border-slate-300 px-1 py-0.2 text-slate-700">
                                        {item.categoryDisplayName}
                                      </span>
                                    )}
                                  </div>
                                  {item.quantity && item.quantity > 1 && (
                                    <span className="font-mono text-xs font-bold text-slate-700 bg-slate-100 px-1.5 py-0.5 border border-slate-300 mt-0.5 inline-block">
                                      {item.quantity}x unidades
                                    </span>
                                  )}
                                </div>
                              </div>
                            </td>
                            <td className="p-3 font-mono text-xs text-slate-600">
                              {item.paidAt
                                ? new Date(item.paidAt).toLocaleString('pt-BR')
                                : 'Confirmado'}
                            </td>
                            <td className="p-3">
                              {item.referenceNumber && (
                                <span className="inline-block font-mono font-bold text-xs bg-neo-yellow/40 border border-neo-dark px-1.5 py-0.5 mb-1">
                                  Ref. #{item.referenceNumber}
                                </span>
                              )}
                              <div className="flex items-center gap-1 text-[11px] font-mono text-slate-600">
                                <span className="truncate max-w-[120px]" title={item.id}>
                                  UUID: {item.id.slice(0, 8)}...
                                </span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    navigator.clipboard.writeText(item.id);
                                    toast.success('UUID copiado!');
                                  }}
                                  className="p-1 hover:bg-slate-200 border border-slate-300 text-slate-600 cursor-pointer"
                                  title="Copiar UUID"
                                >
                                  <Copy className="w-3 h-3" />
                                </button>
                              </div>
                            </td>
                            <td className="p-3 text-right">
                              <button
                                onClick={() => handleExchange(item.id, item.productName)}
                                disabled={exchangingId !== null || isBatchExchanging}
                                className="neo-btn-primary py-2 px-4 text-xs inline-flex items-center gap-1.5 shadow-neo-xs cursor-pointer"
                              >
                                <CheckCircle2 className="w-4 h-4" />
                                <span>
                                  {exchangingId === item.id
                                    ? 'Registrando...'
                                    : 'Entregar Ficha Física'}
                                </span>
                              </button>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* MODAL DE VENDA PRESENCIAL NO BALCÃO */}
        {isBalcaoSaleModalOpen &&
          createPortal(
            <div className="fixed inset-0 z-[9999] bg-slate-950/85 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-fade-in">
              <div className="w-full max-w-lg bg-white border-3 border-neo-dark shadow-neo-lg my-auto max-h-[90vh] flex flex-col overflow-hidden">
                <div className="p-4 bg-neo-yellow border-b-3 border-neo-dark flex items-center justify-between shrink-0">
                  <div className="flex items-center gap-2">
                    <PlusCircle className="w-5 h-5 text-neo-dark" />
                    <h3 className="font-heading font-bold text-sm text-neo-dark">
                      Venda Presencial no Balcão
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsBalcaoSaleModalOpen(false)}
                    className="p-1 border-2 border-neo-dark bg-white hover:bg-slate-100 cursor-pointer"
                    title="Fechar"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <form onSubmit={handleStartPresentialSale} className="p-6 space-y-4 overflow-y-auto flex-1">
                  <p className="text-xs text-slate-600 font-sans leading-relaxed">
                    Gere uma cobrança PagTesouro via PIX no balcão. Após a confirmação na tela, entregue a ficha física correspondente.
                  </p>

                  <div>
                    <label className="block text-xs font-heading font-semibold text-slate-700 mb-1">
                      Produto / Refeição *
                    </label>
                    <select
                      value={selectedProductId}
                      onChange={(e) => setSelectedProductId(e.target.value)}
                      className="neo-input text-xs font-medium"
                      required
                    >
                      {availableProducts.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.title} -{' '}
                          {new Intl.NumberFormat('pt-BR', {
                            style: 'currency',
                            currency: 'BRL',
                          }).format(p.price)}{' '}
                          ({getCategoryLabel(p.category)})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-heading font-semibold text-slate-700 mb-1">
                        Quantidade *
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={20}
                        value={saleQuantity}
                        onChange={(e) => setSaleQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                        className="neo-input text-xs font-mono"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-heading font-semibold text-slate-700 mb-1">
                        CPF do Pagador *
                      </label>
                      <input
                        type="text"
                        maxLength={14}
                        required
                        value={saleBuyerCpf}
                        onChange={(e) => setSaleBuyerCpf(formatCpf(e.target.value))}
                        placeholder="000.000.000-00"
                        className="neo-input text-xs font-mono"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-heading font-semibold text-slate-700 mb-1">
                      Nome Completo do Pagador *
                    </label>
                    <input
                      type="text"
                      required
                      value={saleBuyerName}
                      onChange={(e) => setSaleBuyerName(e.target.value)}
                      placeholder="Nome completo para registro na tesouraria"
                      className="neo-input text-xs"
                    />
                  </div>

                  <div className="flex justify-end gap-2 pt-3 border-t-2 border-slate-200">
                    <button
                      type="button"
                      onClick={() => setIsBalcaoSaleModalOpen(false)}
                      className="neo-btn bg-white py-2.5 px-4 text-xs cursor-pointer"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      disabled={isGeneratingSale}
                      className="neo-btn-primary py-2.5 px-5 text-xs font-heading font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <QrCode className="w-4 h-4" />
                      <span>{isGeneratingSale ? 'Gerando Cobrança...' : 'Gerar Cobrança PIX'}</span>
                    </button>
                  </div>
                </form>
              </div>
            </div>,
            document.body
          )}

        {/* MODAL PAGTESOURO DE COBRANÇA PRESENCIAL */}
        <PagTesouroPaymentModal
          isOpen={isSalePaymentModalOpen}
          onClose={() => setIsSalePaymentModalOpen(false)}
          payments={saleCheckoutGuides}
          orderId={saleOrderId}
          contributorName={saleBuyerName || undefined}
          onSuccess={() => {
            toast.success('Pagamento confirmado no balcão! Entregue a ficha física ao titular.');
            setIsSalePaymentModalOpen(false);
            if (saleBuyerCpf) {
              setCpfInput(saleBuyerCpf);
              setSearchMode('CPF');
              handleSearch();
            }
          }}
        />
      </div>
    </Layout>
  );
}
