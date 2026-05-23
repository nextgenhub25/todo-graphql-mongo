import { createRouter, RouterProvider } from "@tanstack/react-router"
import { routeTree } from "./routeTree.gen"
import { Toaster } from 'react-hot-toast'

const router=createRouter({routeTree})
export default function App() {
  return (
    <>
     <RouterProvider router={router}/>
     <Toaster />
    </>
  )
}
