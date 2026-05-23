import { gql } from "@apollo/client";
import type { ReactNode } from "react";

export interface User {
  id: string;
  name: string;
  email: string;
  token: string;
  role: "admin" | "user";
}

export interface RegisterProps {
  name: string;
  email: string;
  password: string;
}

export interface LoginProps {
  email: string;
  password: string;
}

export interface AuthResponse {
  success: boolean;
  data?: User;
  message?: string;
}

export interface AuthContextType {
  user: User | null;
  loading: boolean;

  login: (
    email: string,
    password: string
  ) => Promise<AuthResponse>;

  register: (
    data: RegisterProps
  ) => Promise<AuthResponse>;

  logout: () => void;

  isAuthenticated: boolean;
}

export interface AuthProviderProps {
  children: ReactNode;
}

export interface LoginResponse {
  login: User;
}

export interface RegisterResponse {
  register: {
    success: boolean;
    message: string;
  };
}


export interface Category {
  id: string;  // Changed from _id to id
  name: string;
  slug: string;
}

export interface CategoryResponse {
  register: {
    success: boolean;
    message: string;
    category: Category;
  };
}

export interface CategoryVariables {
  name: string;
  slug: string;
}

export interface Todos {
  id: string
  title: string
  category: Category
  description: string
  image: string
  status: string
  priority: string
}

export interface TodosResponse {
  registerTodos: {
    success: boolean
    message: string
    todo: Todos
  }
}

export interface TodosVariable {
  title: string
  category: string // category id
  description: string
  image: string
  status: string
  priority: string
}


export const LOGIN_MUTATION = gql`
  mutation Login($email: String!, $password: String!) {
    login(email: $email, password: $password) {
      id
      name
      email
      role
      token
    }
  }
`;

export const QUERY_ME = gql`
  query GetMe {
    me {
      id
      name
      email
      role
      createdAt
    }
  }
`;

export const REGISTER_MUTATION = gql`
  mutation Register(
    $name: String!
    $email: String!
    $password: String!
    $role:String!
  ) {
    register(
      name: $name
      email: $email
      password: $password
      role:$role
    ) {
      success
      message
    }
  }
`;


export const CATEGORY_MUTATION = gql`
  mutation RegisterCategory($name: String!, $slug: String!) {
    registerCategory(name: $name, slug: $slug) {
      success
      message
      category {
        id
        name
        slug
      }
    }
  }
`;

export const QUERY_ALL_CATEGORIES = gql`
  query GetAllCategories {
    categories {
      id
      name
      slug
    }
  }
`;

export const QUERY_SINGLE_CATEGORY = gql`
  query GetSingleCategory($id: ID!) {
    category(id: $id) {
      id
      name
      slug
    }
  }
`;

export const DELETE_CATEGORY = gql`
  mutation DeleteCategory($id: ID!) {
    deleteCategory(id: $id)
  }
`
export const UPDATE_CATEGORY = gql`
  mutation UpdateCategory($id: ID!, $name: String, $slug: String) {
    updateCategory(id: $id, name: $name, slug: $slug) {
      id
      name
      slug
    }
  }
`
export const TODOS_MUTATION = gql`
  mutation CreateTodos(
    $title: String!
    $category: ID!
    $description: String!
    $price: Float!
    $image: Upload
    $status: String
    $priority: String
  ) {
    createTodos(
      title: $title
      category: $category
      description: $description
      price: $price
      image: $image
      status: $status
      priority: $priority
    ) {
      success
      message
      todos {
        id
        title
        price
      }
    }
  }
`
export const QUERY_ALL_TODOS = gql`
  query GetAllTodos(
    $page: Int
    $limit: Int
    $search: String
    $status: String
    $priority: String
  ) {
    todos(
      page: $page
      limit: $limit
      search: $search
      status: $status
      priority: $priority
    ) {

      totalTodos
      totalPages
      currentPage
      limit

      todos {
        id
        title

        category {
          id
          name
          slug
        }

        description
        price
        image
        status
        priority
      }
    }
  }
`
export const QUERY_SINGLE_TODOS = gql`
  query GetSingleTodo($id: ID!) {
    todo(id: $id) {
      id
      title
      category {
        id
        name
        slug
      }
      description
      price
      image
      status
      priority
    }
  }
`
export const DELETE_TODOS=gql`
mutation DeleteTodos($id:ID!){
deleteTodos(id:$id)
}
`
export const UPDATE_TODOS = gql`
  mutation UpdateTodos(
    $id: ID!
    $title: String
    $category: ID
    $description: String
    $price: Float
    $image: Upload
    $status: String
    $priority: String
  ) {
    updateTodos(
      id: $id
      title: $title
      category: $category
      description: $description
      price: $price
      image: $image
      status: $status
      priority: $priority
    ) {
      success
      message
      todos {
        id
        title
        price
        image
        description
        status
        priority
      }
    }
  }
`