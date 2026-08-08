type ButtonProp ={
    className?:string,
    label?: React.ReactNode,
    onClick ?: () => void,
    style? : React.CSSProperties
}

export const Button = ({className,label,onClick,style}: ButtonProp) => {
    return(
      <div>
          <button 
          className={className} 
          onClick={onClick}
          style ={{width:"5rem", height: "2.3rem",border: "none",backgroundColor:"white",...style}}>
            {label}
          </button>
        
      </div>
    )
}