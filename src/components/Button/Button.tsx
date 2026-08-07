import styles from './Button.module.css'

type ButtonProp = {
    className?: string,
    label?: string,
    onClick?: () => void,
    style?: React.CSSProperties,
  
  
}

export const Button = ({ className, label, onClick, style} : ButtonProp) => {
   

    return (
        <button
            className={className}
            onClick={onClick}
            style={style}
          
        >
            {label}
        </button>
    )
}