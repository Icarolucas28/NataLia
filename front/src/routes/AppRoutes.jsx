/* Mapa de telas do sistema.
 * Público: início, entrar, cadastros
 * Padrinho · Instituição · Administração: cada uma com seu layout e proteção */
import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { RotaProtegida } from './RotaProtegida';
import { PublicoLayout } from '../layouts/PublicoLayout';
import { PadrinhoLayout } from '../layouts/PadrinhoLayout';
import { InstituicaoLayout } from '../layouts/InstituicaoLayout';
import { AdminLayout } from '../layouts/AdminLayout';
import { CarregandoPagina } from '../components/ui/Carregando';
import { PERFIS } from '../utils/constantes';

// Páginas públicas
import Inicio from '../pages/publico/Inicio';
import Entrar from '../pages/publico/Entrar';
import CadastroPadrinho from '../pages/publico/CadastroPadrinho';
import CadastroInstituicao from '../pages/publico/CadastroInstituicao';
import NaoEncontrada from '../pages/publico/NaoEncontrada';

// Áreas logadas: carregadas só quando a pessoa entra nelas
const Sugestoes = lazy(() => import('../pages/padrinho/Sugestoes'));
const ConfirmarApadrinhamento = lazy(() => import('../pages/padrinho/ConfirmarApadrinhamento'));
const ApadrinhamentoConfirmado = lazy(() => import('../pages/padrinho/ApadrinhamentoConfirmado'));
const MeusApadrinhamentos = lazy(() => import('../pages/padrinho/MeusApadrinhamentos'));
const MeuPerfil = lazy(() => import('../pages/padrinho/MeuPerfil'));

const GestaoCartinhas = lazy(() => import('../pages/instituicao/GestaoCartinhas'));
const FormCartinha = lazy(() => import('../pages/instituicao/FormCartinha'));
const EmAnalise = lazy(() => import('../pages/instituicao/EmAnalise'));

const AdminInstituicoes = lazy(() => import('../pages/admin/AdminInstituicoes'));
const AdminInstituicaoDetalhe = lazy(() => import('../pages/admin/AdminInstituicaoDetalhe'));

export function AppRoutes() {
  return (
    <Suspense
      fallback={
        <div className="container">
          <CarregandoPagina />
        </div>
      }
    >
      <Routes>
        <Route element={<PublicoLayout />}>
          <Route path="/" element={<Inicio />} />
          <Route path="/entrar" element={<Entrar />} />
          <Route path="/cadastro/padrinho" element={<CadastroPadrinho />} />
          <Route path="/cadastro/instituicao" element={<CadastroInstituicao />} />
        </Route>

        {/* Tela de apadrinhamento */}
        <Route element={<RotaProtegida perfil={PERFIS.PADRINHO} />}>
          <Route path="/padrinho" element={<PadrinhoLayout />}>
            <Route index element={<Navigate to="sugestoes" replace />} />
            <Route path="sugestoes" element={<Sugestoes />} />
            <Route path="confirmar" element={<ConfirmarApadrinhamento />} />
            <Route path="apadrinhamento-confirmado" element={<ApadrinhamentoConfirmado />} />
            <Route path="apadrinhamentos" element={<MeusApadrinhamentos />} />
            <Route path="perfil" element={<MeuPerfil />} />
          </Route>
        </Route>

        {/* Tela da instituição */}
        <Route element={<RotaProtegida perfil={PERFIS.INSTITUICAO} />}>
          <Route path="/instituicao" element={<InstituicaoLayout />}>
            <Route index element={<Navigate to="cartinhas" replace />} />
            <Route path="cartinhas" element={<GestaoCartinhas />} />
            <Route path="cartinhas/nova" element={<FormCartinha />} />
            <Route path="cartinhas/:id/editar" element={<FormCartinha />} />
            <Route path="analise" element={<EmAnalise />} />
          </Route>
        </Route>

        {/* Tela do administrador */}
        <Route element={<RotaProtegida perfil={PERFIS.ADMIN} />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Navigate to="instituicoes" replace />} />
            <Route path="instituicoes" element={<AdminInstituicoes />} />
            <Route path="instituicoes/:id" element={<AdminInstituicaoDetalhe />} />
          </Route>
        </Route>

        <Route path="*" element={<NaoEncontrada />} />
      </Routes>
    </Suspense>
  );
}
