import { createFileRoute, useNavigate, useParams } from '@tanstack/react-router'
import {  useMutation, useQuery } from '@apollo/client'
import React, { useState } from 'react'
import { DELETE_CATEGORY, QUERY_ALL_CATEGORIES, QUERY_SINGLE_CATEGORY, UPDATE_CATEGORY } from '../../../context/AuthContext'

type Category = {
  id: string
  name: string
  slug: string
}

type SingleCategoryResponse = {
  category: Category
}

type CategoriesResponse = {
  categories: Category[]
}

export const Route = createFileRoute('/dashboard/category/$id')({
  component: RouteComponent,
})

function RouteComponent() {
  const { id } = useParams({
    from: '/dashboard/category/$id',
  })

  const navigate = useNavigate()

  const [isEditing, setIsEditing] = useState(false)

  const [editForm, setEditForm] = useState({
    name: '',
    slug: '',
  })

  const { data, loading, error } =
    useQuery<SingleCategoryResponse>(
      QUERY_SINGLE_CATEGORY,
      {
        variables: { id },
      }
    )

  const [deleteCategory, { loading: deleteLoading }] =
    useMutation(DELETE_CATEGORY, {
      update(cache) {
        cache.evict({
          id: `Category:${id}`,
        })

        try {
          const existingCategories =
            cache.readQuery<CategoriesResponse>({
              query: QUERY_ALL_CATEGORIES,
            })

          if (existingCategories) {
            cache.writeQuery({
              query: QUERY_ALL_CATEGORIES,
              data: {
                categories:
                  existingCategories.categories.filter(
                    (category) =>
                      category.id !== id
                  ),
              },
            })
          }
        } catch (error) {
          console.log(
            'Category list not in cache'
          )
        }

        cache.gc()
      },
    })

  const [updateCategory, { loading: updateLoading }] =
    useMutation(UPDATE_CATEGORY, {
      update(cache, { data }) {
        if (!data) return

        cache.writeQuery({
          query: QUERY_SINGLE_CATEGORY,
          variables: { id },
          data: {
            category: data.updateCategory,
          },
        })

        try {
          const existingCategories =
            cache.readQuery<CategoriesResponse>({
              query: QUERY_ALL_CATEGORIES,
            })

          if (existingCategories) {
            const updatedCategories =
              existingCategories.categories.map(
                (category) =>
                  category.id === id
                    ? data.updateCategory
                    : category
              )

            cache.writeQuery({
              query: QUERY_ALL_CATEGORIES,
              data: {
                categories: updatedCategories,
              },
            })
          }
        } catch (error) {
          console.log(
            'Categories list not in cache'
          )
        }
      },
    })

  const handleDelete = async () => {
    const confirmDelete = window.confirm(
      'Are you sure you want to delete this category?'
    )

    if (!confirmDelete) return

    try {
      await deleteCategory({
        variables: { id },
      })

      navigate({
        to: '/dashboard/category',
      })
    } catch (error) {
      console.error(error)
      alert('Failed to delete category')
    }
  }

  const handleEdit = () => {
    if (data?.category) {
      setEditForm({
        name: data.category.name,
        slug: data.category.slug,
      })

      setIsEditing(true)
    }
  }

  const handleUpdate = async (
    e: React.FormEvent
  ) => {
    e.preventDefault()

    try {
      await updateCategory({
        variables: {
          id,
          name: editForm.name,
          slug: editForm.slug,
        },
      })

      setIsEditing(false)

      setEditForm({
        name: '',
        slug: '',
      })

      alert('Category updated successfully')
    } catch (error) {
      console.error(error)
      alert('Failed to update category')
    }
  }

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    setEditForm({
      ...editForm,
      [e.target.name]: e.target.value,
    })
  }

  if (loading) {
    return (
      <p className="p-10">Loading...</p>
    )
  }

  if (error) {
    return (
      <p className="p-10 text-rose-500">
        Error: {error.message}
      </p>
    )
  }

  if (isEditing) {
    return (
      <div className="p-10 max-w-2xl mx-auto">
        <h2 className="text-2xl font-bold mb-6">
          Edit Category
        </h2>

        <form
          onSubmit={handleUpdate}
          className="space-y-4"
        >
          <div>
            <label className="block text-sm font-medium mb-1">
              Name
            </label>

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
            <label className="block text-sm font-medium mb-1">
              Slug
            </label>

            <input
              type="text"
              name="slug"
              value={editForm.slug}
              onChange={handleInputChange}
              required
              className="w-full border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="submit"
              disabled={updateLoading}
              className="cursor-pointer bg-teal-500 text-white px-6 py-2 rounded-md hover:bg-teal-600 disabled:opacity-50"
            >
              {updateLoading
                ? 'Updating...'
                : 'Update Category'}
            </button>

            <button
              type="button"
              onClick={() =>
                setIsEditing(false)
              }
              className="cursor-pointer bg-gray-500 text-white px-6 py-2 rounded-md hover:bg-gray-600"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    )
  }

  return (
    <div className="p-10">
      <div className="mb-6">
        <button
          className="text-teal-500 hover:underline mb-4 inline-block cursor-pointer"
          onClick={() =>
            navigate({
              to: '/dashboard/category',
            })
          }
        >
          ← Back to Categories
        </button>
      </div>

      <div className="bg-white shadow-md rounded-lg p-6 max-w-2xl">
        <div className="flex justify-between items-start mb-6">
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-500">
                ID
              </label>

              <p className="text-gray-900 font-mono text-sm">
                {data?.category.id}
              </p>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-500">
                Name
              </label>

              <p className="text-xl font-semibold text-gray-900">
                {data?.category.name}
              </p>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-500">
                Slug
              </label>

              <p className="text-gray-900">
                {data?.category.slug}
              </p>
            </div>
          </div>
        </div>

        <div className="flex gap-4 mt-8 pt-6 border-t">
          <button
            onClick={handleEdit}
            className="bg-green-500 px-6 py-2 text-white text-sm rounded-md hover:bg-green-600 transition-colors cursor-pointer"
          >
            Edit Category
          </button>

          <button
            onClick={handleDelete}
            disabled={deleteLoading}
            className="bg-rose-500 px-6 py-2 text-white text-sm rounded-md hover:bg-rose-600 transition-colors disabled:opacity-50 cursor-pointer"
          >
            {deleteLoading
              ? 'Deleting...'
              : 'Delete Category'}
          </button>
        </div>
      </div>
    </div>
  )
}