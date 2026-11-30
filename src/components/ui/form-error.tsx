/** Mensagem de erro de formulário ou de leitura: a que a action devolveu pela URL (`?erro=`), a da
    resposta da API ou a do banco que não respondeu. Sem mensagem, não renderiza nada. */
export function FormError({ message }: { message?: string | null }) {
  if (!message) return null;
  return (
    <p role="alert" className="text-ui text-danger">
      {message}
    </p>
  );
}
