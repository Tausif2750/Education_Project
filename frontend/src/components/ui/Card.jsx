import { cn } from '../../utils/cn'

function Card({ as: Component = 'article', className, children, ...props }) {
  return (
    <Component className={cn('card p-5 md:p-6', className)} {...props}>
      {children}
    </Component>
  )
}

export default Card
