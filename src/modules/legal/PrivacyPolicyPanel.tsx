import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, FileText, Lock, Users, Clock, AlertCircle, ArrowLeft } from 'lucide-react';
import { INSTITUTION } from '../../utils/constants';
import { Layout } from '../../components/layout/Layout';

export const PrivacyPolicyPanel: React.FC = () => {
  return (
    <Layout>
      <div className="max-w-4xl mx-auto px-4 py-4 animate-fade-in">
        <div className="mb-6">
          <Link
            to="/store"
            className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-slate-600 hover:text-neo-dark transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Voltar para a Vitrine
          </Link>
        </div>

        {/* Cabeçalho */}
        <div className="neo-card p-6 md:p-8 bg-white mb-8">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-neo-brand text-white border-2 border-neo-dark flex items-center justify-center shrink-0 shadow-neo-xs">
              <ShieldCheck className="w-7 h-7" />
            </div>
            <div>
              <span className="neo-badge bg-emerald-100 text-emerald-950 mb-2">
                Em Conformidade com a Lei Geral de Proteção de Dados (LGPD)
              </span>
              <h1 className="text-2xl md:text-3xl font-heading font-bold text-neo-dark">
                Termos de Uso e Política de Privacidade
              </h1>
              <p className="text-sm text-slate-600 mt-1">
                {INSTITUTION.fullName} • {INSTITUTION.sector}
              </p>
              <p className="text-xs font-mono text-slate-500 mt-2">
                Última atualização: {new Date().toLocaleDateString('pt-BR')} • Versão Oficial Acadêmica
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          {/* Seção 1: Apresentação e Controlador dos Dados */}
          <div className="neo-card p-6 bg-white space-y-3">
            <div className="flex items-center gap-2 border-b-2 border-neo-dark pb-2">
              <FileText className="w-5 h-5 text-neo-brand" />
              <h2 className="font-heading font-bold text-base text-neo-dark">
                1. Apresentação e Controlador dos Dados
              </h2>
            </div>
            <p className="text-sm text-slate-700 leading-relaxed">
              Este sistema foi concebido para atender às demandas de controle de arrecadação digital e
              distribuição de tíquetes de alimentação no âmbito do{' '}
              <strong>{INSTITUTION.fullName}</strong>. Para todos os fins da Lei Federal nº 13.709/2018
              (Lei Geral de Proteção de Dados Pessoais - LGPD), o controlador do tratamento dos dados é
              o <strong>{INSTITUTION.shortName}</strong>, representado institucionalmente pela sua
              Direção-Geral e pela {INSTITUTION.sector}.
            </p>
            <p className="text-sm text-slate-700 leading-relaxed">
              O canal oficial de suporte e contato para assuntos pertinentes a este sistema é o e-mail{' '}
              <code className="bg-slate-100 px-2 py-0.5 border border-slate-300 font-mono text-xs">
                {INSTITUTION.supportEmail}
              </code>
              .
            </p>
          </div>

          {/* Seção 2: Dados Pessoais Coletados e Base Legal */}
          <div className="neo-card p-6 bg-white space-y-3">
            <div className="flex items-center gap-2 border-b-2 border-neo-dark pb-2">
              <Users className="w-5 h-5 text-neo-accent" />
              <h2 className="font-heading font-bold text-base text-neo-dark">
                2. Dados Coletados e Bases Legais (Art. 7º e 23 da LGPD)
              </h2>
            </div>
            <p className="text-sm text-slate-700 leading-relaxed">
              O tratamento de dados pessoais no âmbito deste portal é estritamente restrito aos dados
              indispensáveis para o cumprimento de obrigação legal e execução de políticas públicas de
              assistência estudantil e gestão orçamentária (Art. 7º, incisos II e III, e Art. 23 da
              LGPD).
            </p>
            <div className="border-2 border-neo-dark divide-y-2 divide-neo-dark text-xs">
              <div className="p-3 bg-slate-50 flex flex-col md:flex-row md:items-center justify-between gap-2">
                <span className="font-bold text-neo-dark">Nome Completo e Sobrenome</span>
                <span className="text-slate-600">Identificação nominal no balcão e conferência na entrega física</span>
              </div>
              <div className="p-3 bg-white flex flex-col md:flex-row md:items-center justify-between gap-2">
                <span className="font-bold text-neo-dark">CPF (Cadastro de Pessoas Físicas)</span>
                <span className="text-slate-600">
                  Chave primária de identificação unívoca no balcão e emissão no PagTesouro / STN
                </span>
              </div>
              <div className="p-3 bg-slate-50 flex flex-col md:flex-row md:items-center justify-between gap-2">
                <span className="font-bold text-neo-dark">Endereço de E-mail</span>
                <span className="text-slate-600">
                  Comunicação institucional, notificações de confirmação de pagamento e recuperação de acesso
                </span>
              </div>
              <div className="p-3 bg-white flex flex-col md:flex-row md:items-center justify-between gap-2">
                <span className="font-bold text-neo-dark">Histórico de Pedidos e UUIDs de Transação</span>
                <span className="text-slate-600">
                  Rastreabilidade de compras de tíquetes e prestação de contas orçamentárias à União
                </span>
              </div>
            </div>
          </div>

          {/* Seção 3: Finalidade e Uso dos Tíquetes */}
          <div className="neo-card p-6 bg-white space-y-3">
            <div className="flex items-center gap-2 border-b-2 border-neo-dark pb-2">
              <Clock className="w-5 h-5 text-amber-600" />
              <h2 className="font-heading font-bold text-base text-neo-dark">
                3. Regras de Emissão, Pagamento e Retirada de Tíquetes
              </h2>
            </div>
            <div className="space-y-2 text-sm text-slate-700 leading-relaxed">
              <p>
                <strong>• Emissão e Pagamento:</strong> A aquisição de tíquetes pode ser realizada pelo
                portal online (via integração oficial com o PagTesouro / Secretaria do Tesouro Nacional)
                ou presencialmente no Balcão da Tesouraria via leitura de QR Code PIX do PagTesouro gerado
                no guichê.
              </p>
              <p>
                <strong>• Retirada da Ficha Física:</strong> A aquisição digital do tíquete dá direito à
                retirada da ficha física de refeição no <strong>Balcão da Tesouraria</strong> ({INSTITUTION.sector}). O
                titular deve se dirigir ao guichê e apresentar o <strong>código do tíquete</strong> ou documento com foto para conferência
                e baixa no sistema. O operador entregará a ficha de papel correspondente à categoria
                adquirida.
              </p>
              <p>
                <strong>• Utilização no Refeitório:</strong> A ficha física entregue pela Tesouraria é o
                instrumento válido para acesso na portaria do {INSTITUTION.refectoryLocation}. Não há catracas
                eletrônicas ou leitura digital na porta do refeitório; o procedimento segue a logística
                física oficial da instituição.
              </p>
              <p>
                <strong>• Comprovante do Tíquete:</strong> Toda transação possui um identificador unívoco
                e código curto. Esse comprovante está disponível na aba "Minha Carteira" do portal e pode ser
                apresentado ao operador caso haja necessidade de conciliação ou conferência manual.
              </p>
            </div>
          </div>

          {/* Seção 4: Segurança da Informação */}
          <div className="neo-card p-6 bg-white space-y-3">
            <div className="flex items-center gap-2 border-b-2 border-neo-dark pb-2">
              <Lock className="w-5 h-5 text-neo-brand" />
              <h2 className="font-heading font-bold text-base text-neo-dark">
                4. Segurança da Informação e Tratamento Técnico
              </h2>
            </div>
            <p className="text-sm text-slate-700 leading-relaxed">
              Em conformidade com as boas práticas de segurança cibernética da administração pública
              federal:
            </p>
            <ul className="list-disc list-inside space-y-1.5 text-xs text-slate-700 leading-relaxed">
              <li>
                <strong>Autenticação Segura:</strong> As credenciais de acesso utilizam derivação de chave
                criptográfica moderna (BCrypt com salt aleatório), impedindo o armazenamento de senhas em
                texto puro.
              </li>
              <li>
                <strong>Proteção de Sessão:</strong> Os tokens de autenticação são transmitidos de forma
                cifrada via HTTPS/TLS e armazenados em cookies protegidos com as diretivas de isolamento
                de origem.
              </li>
              <li>
                <strong>Intermediação de Pagamentos:</strong> O sistema não armazena dados de cartões ou
                chaves bancárias; todas as liquidações financeiras ocorrem diretamente no ambiente seguro
                da Secretaria do Tesouro Nacional (PagTesouro / STN).
              </li>
              <li>
                <strong>Auditoria e Controle de Acesso:</strong> O acesso ao painel de baixa da
                tesouraria é restrito aos servidores e operadores autorizados com papel de administração.
              </li>
            </ul>
          </div>

          {/* Seção 5: Direitos do Titular de Dados */}
          <div className="neo-card p-6 bg-white space-y-3">
            <div className="flex items-center gap-2 border-b-2 border-neo-dark pb-2">
              <AlertCircle className="w-5 h-5 text-slate-700" />
              <h2 className="font-heading font-bold text-base text-neo-dark">
                5. Direitos do Titular e Disposições Finais
              </h2>
            </div>
            <p className="text-sm text-slate-700 leading-relaxed">
              Nos termos do Art. 18 da LGPD, o usuário tem direito à confirmação da existência de
              tratamento, acesso aos seus dados pessoais, correção de dados incompletos ou inexatos e
              informações sobre as entidades públicas com as quais foram compartilhados os dados
              (Secretaria do Tesouro Nacional / Ministério da Fazenda).
            </p>
            <p className="text-sm text-slate-700 leading-relaxed">
              Solicitações relativas à privacidade de dados ou esclarecimentos sobre o funcionamento do
              portal de tíquetes devem ser protocoladas diretamente junto à {INSTITUTION.sector} no{' '}
              {INSTITUTION.campus} ou via correio eletrônico em{' '}
              <strong>{INSTITUTION.supportEmail}</strong>.
            </p>
          </div>
        </div>
      </div>
    </Layout>
  );
};
