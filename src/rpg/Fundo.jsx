// Fundo.jsx — imagem de cenário atrás do conteúdo (o conteúdo fica no centro).
// Projeto: pode ser um cenário cadastrado pelo admin (endereço da imagem) ou a imagem enviada pela própria pessoa.

import { useMemo } from 'react';
import { useApp } from './contexto';

export default function Fundo() {
  const { perfil, cenarios } = useApp();

  const imagem = useMemo(() => {
    if (!perfil) return '';
    const escolhido = cenarios.find((c) => c.id === perfil.cenarioId);
    return escolhido ? escolhido.arquivo : perfil.personagem.fundoPersonalizado || '';
  }, [perfil, cenarios]);

  return <div className="rpg-fundo" style={{ backgroundImage: imagem ? `url(${JSON.stringify(imagem)})` : 'none' }} />;
}
