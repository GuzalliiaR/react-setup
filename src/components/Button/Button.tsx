interface ButtonProps {
  className: string;
  onClick: () => void;
  text: string;
}

export function Button(props: ButtonProps) {
  const { className, onClick, text } = props;

  return (
    <button type="button" onClick={onClick} className={className}>
      {text}
    </button>
  );
}
