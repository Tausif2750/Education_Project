import RoleGuard from './RoleGuard'

function RoleBasedRoute(props) {
  return <RoleGuard {...props} />
}

export default RoleBasedRoute
