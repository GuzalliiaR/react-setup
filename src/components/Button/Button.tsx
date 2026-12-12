interface ButtonProps {
  className: string;
  onClick: () => void;
}

export function Button(props: ButtonProps) {
  const { className, onClick } = props;

  return (
    <button type="button" onClick={onClick} className={className}>
      Save location
    </button>
  );
}
