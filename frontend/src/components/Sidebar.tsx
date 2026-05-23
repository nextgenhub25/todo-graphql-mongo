import { Link } from "@tanstack/react-router";
import { useState } from "react"


const dashNavItems=[
    {name:"Dashbarod", href:"/dashboard"},
    {name:"Categories",
        children:[
            {name:"All Categories", href:"/dashboard/category"},
            {name:"Create Category", href:"/dashboard/category/createCategory"}
        ]

    },
     {name:"Todos",
        children:[
            {name:"All Todos", href:"/dashboard/todos"},
            {name:"Create Todos", href:"/dashboard/todos/createTodos"}
        ]
    },
    {name:"Users",
        children:[
            {name:"All Users", href:"/dashboard/users"},
        ]
    }
   
]

export default function Sidebar() {
    const [openMenu, setOpenMenu]=useState<string | null>(null);

    const toggle =(name:string)=>{
        setOpenMenu(openMenu === name ? null:name);
    }

  return (
    <div className="p-4 bg-gray-100 h-screen">
      {dashNavItems.map((item)=>(
        <div className="mb-2" key={item.name}>
            {item.children?(
                <button
                onClick={()=>item.name && toggle(item.name)}
                className="w-full text-left font-semibold p-2 hover:bg-gray-200 rounded cursor-pointer"
                >{item.name}</button>
            ):(
                <Link to={item.href} className="block font-semibold p-2 hover:bg-gray-200 rounded cursor-pointer">
                    {item.name}
                </Link>
            )}

            {item.children && openMenu === item.name &&(
                <div className="ml-4 mt-1 flex flex-col gap-1">
                    {item.children.map((child)=>(
                        <Link 
                        key={child.name}
                        to={child.href}
                        className="text-sm p-2 hover:bg-gray-200 rounded cursor-pointer"
                        >
                            {child.name}
                        </Link>
                    ))}
                </div>
            )}
        </div>
      ))}
    </div>
  )
}
