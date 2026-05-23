import { gql, useQuery, useApolloClient } from '@apollo/client'
import { createFileRoute,Link } from '@tanstack/react-router'
import { useCallback } from 'react'

type User = {
  id: string
  name: string
  email: string
  role: string
}

type UsersResponse = {
  users: User[]
}

const QUERY_ALL_USERS = gql`
  query GetAllUsers {
    users {
      id
      name
      email
      role
    }
  }
`

const QUERY_SINGLE_USER = gql`
  query GetSingleUser($id: ID!) {
    user(id: $id) {
      id
      name
      email
      role
    }
  }
`

// Prefetch function for single user
const prefetchUser = async (client: any, userId: string) => {
  try {
    await client.query({
      query: QUERY_SINGLE_USER,
      variables: { id: userId },
      fetchPolicy: 'cache-first',
    })
    // console.log(`✅ User ${userId} prefetched`)
  } catch (error) {
    console.error(`❌ Failed to prefetch user ${userId}:`, error)
  }
}

export const Route = createFileRoute('/dashboard/users/')({
  component: RouteComponent,
  // Preload the route component
  staticData: {
    preload: true,
  },
  // Add loader for route-level preloading
  loader: async ({ context }) => {
    // Preload the first few users
    const client = (context as any).apolloClient
    if (client) {
      // Optionally preload something at route level
      console.log('Dashboard users route preloaded')
    }
    return {}
  }
})

function RouteComponent() {
  const client = useApolloClient()
  const { data, loading, error } = useQuery<UsersResponse>(QUERY_ALL_USERS, {
    fetchPolicy: 'cache-and-network',
    nextFetchPolicy: 'cache-first',
  })
  
  
  const handleMouseEnter = useCallback((userId: string) => {
    // Preload user data on hover
    prefetchUser(client, userId)
  }, [client])

  if (loading && !data) return (
    <div className="px-10 md:px-20">
      <h2 className="font-bold text-2xl mb-4">All Users</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[1, 2, 3].map(i => (
          <div key={i} className="rounded-md border-gray-400 shadow-md p-4 animate-pulse">
            <div className="h-6 bg-gray-200 rounded mb-4"></div>
            <div className="h-4 bg-gray-200 rounded mb-2"></div>
            <div className="h-4 bg-gray-200 rounded w-2/3"></div>
          </div>
        ))}
      </div>
    </div>
  )

  if (error) {
    console.log(error);
    return <p>Error Fetching Users: {error.message}</p>;
  }

  return (
    <div className="px-10 md:px-20">
      <h2 className="font-bold text-2xl mb-4">
        All Users 
        <span className="text-sm text-gray-500 ml-2">
          ({data?.users.length} total)
        </span>
      </h2>
      
      <div className="grid grid-cols-1 md:grid-cols-3 justify-between items-center gap-6">
        {data?.users.map(user => (
          <div 
            className="rounded-md border-gray-400 shadow-md hover:scale-105 transition-all ease-in-out cursor-pointer" 
            key={user.id}
          >
            <div className="relative z-40 flex flex-col justify-center items-center gap-4">
              <div className="w-20 h-20 bg-gradient-to-br from-teal-400 to-teal-600 rounded-full flex items-center justify-center text-white text-2xl font-bold mt-4">
                {user.name.charAt(0).toUpperCase()}
              </div>
              
              <h2 className='font-bold text-center text-xl py-2'>{user.name}</h2>
              <mark className='block px-2 py-1 rounded text-sm'>{user.email}</mark>
              <small className='capitalize pb-2 text-gray-600'>{user.role}</small>
              
              <Link
                to="/dashboard/users/$id"
                params={{ id: user.id }}
                onMouseEnter={() => handleMouseEnter(user.id)} // Preload on hover
                onTouchStart={() => handleMouseEnter(user.id)} // Preload on touch for mobile
                preload="intent" // TanStack Router's built-in preload
                preloadDelay={50}
                className='mb-6 px-3 py-2 w-full rounded-md text-white mx-2 flex justify-center bg-teal-500 cursor-pointer hover:bg-teal-600 transition-colors'
              >
                View Details →
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}