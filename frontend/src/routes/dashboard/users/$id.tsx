import { createFileRoute, useNavigate, useParams } from '@tanstack/react-router'
import { gql } from '@apollo/client'
import { useMutation, useQuery } from '@apollo/client'
import { useState } from 'react'

type User = {
  id: string
  name: string
  email: string
  role: string
}

type UserResponse = {
  user: User
}

type UsersResponse = {
  users: User[]
}

// Query to get all users (for cache updates)
const GET_ALL_USERS = gql`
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

const DELETE_USER = gql`
  mutation DeleteUser($id: ID!) {
    deleteUser(id: $id)
  }
`

const UPDATE_USER = gql`
  mutation UpdateUser($id: ID!, $name: String, $email: String, $password: String, $role: String) {
    updateUser(id: $id, name: $name, email: $email, password: $password, role: $role) {
      id
      name
      email
      role
    }
  }
`

export const Route = createFileRoute('/dashboard/users/$id')({
  component: RouteComponent,
})

function RouteComponent() {
  const { id } = useParams({
    from: '/dashboard/users/$id',
  })
  
  const navigate = useNavigate()
  const [isEditing, setIsEditing] = useState(false)
  const [editForm, setEditForm] = useState({
    name: '',
    email: '',
    role: '',
    password: ''
  })

  const { data, loading, error } = useQuery<UserResponse>(
    QUERY_SINGLE_USER,
    {
      variables: { id },
    }
  )

  // Delete mutation with cache update
  const [deleteUser, { loading: deleteLoading }] = useMutation(DELETE_USER, {
    // @ts-ignore
    update(cache, { data }) {
      // Method 1: Evict the individual user from cache
      cache.evict({ id: `User:${id}` })
      
      // Method 2: Update the users list if it exists in cache
      try {
        const existingUsers = cache.readQuery<UsersResponse>({ query: GET_ALL_USERS })
        if (existingUsers) {
          cache.writeQuery({
            query: GET_ALL_USERS,
            data: {
              users: existingUsers.users.filter((user: User) => user.id !== id)
            }
          })
        }
      } catch (e) {
        // GET_ALL_USERS query doesn't exist in cache yet
        console.log('Users list not in cache, skipping update')
      }
      
      // Clean up garbage collected items
      cache.gc()
    },
    // Optional: refetch after delete to be safe
    refetchQueries: [{ query: GET_ALL_USERS }]
  })

  // Update mutation with cache update
  const [updateUser, { loading: updateLoading }] = useMutation(UPDATE_USER, {
    update(cache, { data: { updateUser } }) {
      // Update the single user query in cache
      cache.writeQuery({
        query: QUERY_SINGLE_USER,
        variables: { id },
        data: {
          user: updateUser
        }
      })
      
      // Update the user in the users list if it exists
      try {
        const existingUsers = cache.readQuery<UsersResponse>({ query: GET_ALL_USERS })
        if (existingUsers) {
          const updatedUsers = existingUsers.users.map(user => 
            user.id === id ? updateUser : user
          )
          cache.writeQuery({
            query: GET_ALL_USERS,
            data: {
              users: updatedUsers
            }
          })
        }
      } catch (e) {
        console.log('Users list not in cache, skipping update')
      }
    }
  })

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        await deleteUser({
          variables: { id },
        })
        navigate({
          to: '/dashboard/users',
        })
      } catch (error) {
        console.error('Delete error:', error)
        alert('Failed to delete user')
      }
    }
  }

  const handleEdit = () => {
    if (data?.user) {
      setEditForm({
        name: data.user.name,
        email: data.user.email,
        role: data.user.role,
        password: ''
      })
      setIsEditing(true)
    }
  }

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Remove empty password field if not changed
    const updateData: any = {
      id,
      name: editForm.name,
      email: editForm.email,
      role: editForm.role,
    }
    
    if (editForm.password && editForm.password.trim() !== '') {
      updateData.password = editForm.password
    }
    
    try {
      await updateUser({
        variables: updateData,
      })
      setIsEditing(false)
      setEditForm({ name: '', email: '', role: '', password: '' })
      alert('User updated successfully!')
    } catch (error) {
      console.error('Update error:', error)
      alert('Failed to update user')
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setEditForm({
      ...editForm,
      [e.target.name]: e.target.value
    })
  }

  if (loading) return <p className="p-10">Loading...</p>
  if (error) {
    console.log(error)
    return <p className="p-10 text-red-500">Error: {error.message}</p>
  }

  // Edit Form View
  if (isEditing) {
    return (
      <div className="p-10 max-w-2xl mx-auto">
        <h2 className="text-2xl font-bold mb-6">Edit User</h2>
        
        <form onSubmit={handleUpdate} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Name</label>
            <input
              type="text"
              name="name"
              value={editForm.name}
              onChange={handleInputChange}
              required
              className="w-full border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-1">Email</label>
            <input
              type="email"
              name="email"
              value={editForm.email}
              onChange={handleInputChange}
              required
              className="w-full border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-1">Role</label>
            <select
              name="role"
              value={editForm.role}
              onChange={handleInputChange}
              className="w-full border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-teal-500"
            >
              <option value="user">User</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-1">
              Password (leave empty to keep current)
            </label>
            <input
              type="password"
              name="password"
              value={editForm.password}
              onChange={handleInputChange}
              placeholder="Enter new password"
              className="w-full border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>
          
          <div className="flex gap-3 pt-4">
            <button
              type="submit"
              disabled={updateLoading}
              className="cursor-pointer bg-teal-500 text-white px-6 py-2 rounded-md hover:bg-teal-600 disabled:opacity-50"
            >
              {updateLoading ? 'Updating...' : 'Update User'}
            </button>
            
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="cursor-pointer bg-gray-500 text-white px-6 py-2 rounded-md hover:bg-gray-600"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    )
  }

  // View User Details
  return (
    <div className="p-10">
      <div className="mb-6">
        <button
          onClick={() => navigate({ to: '/dashboard/users' })}
          className="text-teal-500 hover:underline mb-4 inline-block cursor-pointer"
        >
          ← Back to Users
        </button>
      </div>

      <div className="bg-white shadow-md rounded-lg p-6 max-w-2xl">
        <div className="flex justify-between items-start mb-6">
          <h2 className="text-2xl font-bold text-gray-800">User Details</h2>
          <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
            data?.user.role === 'admin' 
              ? 'bg-purple-100 text-purple-800' 
              : 'bg-green-100 text-green-800'
          }`}>
            {data?.user.role}
          </span>
        </div>
        
        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-500">ID</label>
            <p className="text-gray-900 font-mono text-sm">{id}</p>
          </div>
          
          <div>
            <label className="text-sm font-medium text-gray-500">Name</label>
            <p className="text-xl font-semibold text-gray-900">{data?.user.name}</p>
          </div>
          
          <div>
            <label className="text-sm font-medium text-gray-500">Email</label>
            <p className="text-gray-900">{data?.user.email}</p>
          </div>
        </div>

        <div className="flex justify-between items-center mt-8 pt-6 border-t">
          <button
            onClick={handleEdit}
            className="bg-green-500 px-6 py-2 text-white text-sm rounded-md hover:bg-green-600 transition-colors cursor-pointer"
          >
            Edit User
          </button>

          <button
            onClick={handleDelete}
            disabled={deleteLoading}
            className="bg-rose-500 px-6 py-2 text-white text-sm rounded-md hover:bg-rose-600 transition-colors disabled:opacity-50 cursor-pointer"
          >
            {deleteLoading ? 'Deleting...' : 'Delete User'}
          </button>
        </div>
      </div>
    </div>
  )
}