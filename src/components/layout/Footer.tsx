import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, GraduationCap, MapPin } from 'lucide-react';
import { INSTITUTION } from '../../utils/constants';

export const Footer: React.FC = () => {
  return (
    <footer className="mt-16 bg-white border-t-3 border-neo-dark">
      {/* Barra superior de conformidade institucional */}
      <div className="bg-neo-bg border-b-2 border-neo-dark py-3.5 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-3 text-xs font-mono text-slate-700">
          <div className="flex items-center gap-2">
            <span className="p-1 bg-neo-brand-light border border-neo-dark text-emerald-950">
              <ShieldCheck className="w-4 h-4" />
            </span>
            <span>
              Tratamento de dados pessoais em conformidade com a <strong>LGPD (Lei nº 13.709/2018)</strong>.
            </span>
          </div>
          <div className="flex items-center gap-4 text-slate-600">
            <Link
              to="/privacidade"
              className="text-neo-brand hover:underline font-bold"
            >
              Consultar Política de Privacidade
            </Link>
            <span className="text-slate-400">•</span>
            <span>{INSTITUTION.paymentGateway}</span>
          </div>
        </div>
      </div>

      {/* Grid principal de links e detalhes */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Coluna 1: Identificação Institucional */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-neo-brand border-2 border-neo-dark flex items-center justify-center font-bold text-white text-xs">
                IF
              </div>
              <span className="font-heading font-bold text-sm tracking-tight text-neo-dark">
                {INSTITUTION.shortName}
              </span>
            </div>
            <p className="text-xs text-slate-600 font-sans leading-relaxed">
              Sistema de emissão e controle de tíquetes de alimentação e taxas da Tesouraria do {INSTITUTION.campus}.
            </p>
            <div className="pt-1 text-xs text-slate-600 flex items-start gap-1.5">
              <MapPin className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
              <span>{INSTITUTION.address}</span>
            </div>
          </div>

          {/* Coluna 2: Atendimento e Locais */}
          <div className="space-y-2.5">
            <h4 className="font-heading font-bold text-xs tracking-wider text-neo-dark border-b-2 border-neo-dark pb-1">
              Atendimento e Retirada de Fichas
            </h4>
            <div className="text-xs text-slate-600 space-y-1.5">
              <p>
                <strong>Balcão:</strong> {INSTITUTION.sector}
              </p>
              <p>
                <strong>Horários:</strong> {INSTITUTION.openingHours}
              </p>
              <p>
                <strong>Contato:</strong> {INSTITUTION.supportEmail}
              </p>
            </div>
          </div>

          {/* Coluna 3: Projeto Acadêmico */}
          <div className="space-y-2.5">
            <h4 className="font-heading font-bold text-xs tracking-wider text-neo-dark border-b-2 border-neo-dark pb-1">
              <GraduationCap className="w-4 h-4 text-neo-brand inline mr-1" />
              Projeto de Graduação (TCC)
            </h4>
            <ul className="text-xs font-sans text-slate-600 space-y-1.5">
              <li>
                <strong>Curso:</strong> Bacharelado em Sistemas de Informação
              </li>
              <li>
                <strong>Autor:</strong> Caio da Silva Viana
              </li>
              <li>
                <strong>Instituição:</strong> {INSTITUTION.fullName}
              </li>
              <li>
                <strong>Ano:</strong> {new Date().getFullYear()}
              </li>
            </ul>
          </div>
        </div>

        {/* Rodapé final com copyright */}
        <div className="mt-8 pt-5 border-t-2 border-slate-200 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs font-mono text-slate-500">
          <p>
            © {new Date().getFullYear()} {INSTITUTION.fullName}.
          </p>
          <div>
            <Link to="/privacidade" className="hover:underline text-slate-600">
              Termos de Uso e Política de Privacidade
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
