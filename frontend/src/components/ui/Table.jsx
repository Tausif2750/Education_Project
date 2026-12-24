import { cn } from '../../utils/cn'

function Table({ className, children, caption }) {
  return (
    <div className={cn('table-shell', className)}>
      <table>
        {caption && <caption className="sr-only">{caption}</caption>}
        {children}
      </table>
    </div>
  )
}

export default Table
