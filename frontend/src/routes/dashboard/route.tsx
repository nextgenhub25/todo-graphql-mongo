import { createFileRoute, Outlet } from '@tanstack/react-router'
import Sidebar from '../../components/Sidebar'

export const Route = createFileRoute('/dashboard')({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <div className="flex min-h-screen bg-gray-100">
        <div className="w-[20%] shadow bg-white h-screen">
        <Sidebar/>
        </div>

        <div className="w-[80%] p-4 overfloe-y-auto">
        <Outlet/>
        </div>
    </div>
  )
}
