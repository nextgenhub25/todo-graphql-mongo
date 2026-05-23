import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@apollo/client";
import { QUERY_ME } from "../context/AuthContext";
import { User, Mail, Shield, Calendar, Loader2, AlertCircle } from "lucide-react";

export const Route = createFileRoute("/profile")({
  component: RouteComponent,
});

function RouteComponent() {
  const { data, loading, error } = useQuery(QUERY_ME, {
    fetchPolicy: "cache-and-network",
    onError: (error) => {
      console.log("GraphQL Error Details:", {
        message: error.message,
        graphQLErrors: error.graphQLErrors,
        networkError: error.networkError,
      });
    },
  });

  if (loading && !data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600 font-medium">Loading your profile...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-50 to-orange-100">
        <div className="text-center max-w-md mx-auto px-6">
          <div className="bg-red-100 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-6">
            <AlertCircle className="w-10 h-10 text-red-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-3">Oops! Something went wrong</h2>
          <p className="text-red-600 bg-red-50 rounded-lg p-4 border border-red-200">
            {error.message}
          </p>
          <button
            onClick={() => window.location.reload()}
            className="mt-6 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const user = data?.me;
  const joinedDate = user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  }) : 'N/A';

  const getRoleBadgeColor = (role: string) => {
    switch (role?.toLowerCase()) {
      case 'admin':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'moderator':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      default:
        return 'bg-green-100 text-green-800 border-green-200';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Header Section */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-gradient-to-r from-blue-500 to-indigo-600 shadow-lg mb-4">
            <User className="w-12 h-12 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">My Profile</h1>
          <p className="text-gray-600">Manage your personal information</p>
        </div>

        {/* Profile Card */}
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
          {/* Cover Section */}
          <div className="h-32 bg-gradient-to-r from-blue-500 to-indigo-600"></div>
          
          {/* Profile Content */}
          <div className="px-8 pb-8">
            {/* Avatar Section */}
            <div className="flex justify-center -mt-12 mb-8">
              <div className="bg-white rounded-full p-1 shadow-lg">
                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center">
                  <span className="text-3xl font-bold text-white">
                    {user?.name?.charAt(0).toUpperCase() || 'U'}
                  </span>
                </div>
              </div>
            </div>

            {/* User Info */}
            <div className="space-y-6">
              {/* Name */}
              <div className="group">
                <div className="flex items-center space-x-3 mb-2">
                  <div className="p-2 bg-blue-100 rounded-lg group-hover:bg-blue-200 transition-colors">
                    <User className="w-4 h-4 text-blue-600" />
                  </div>
                  <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">Full Name</p>
                </div>
                <h2 className="text-2xl font-bold text-gray-900 ml-11">
                  {user?.name || 'Not provided'}
                </h2>
              </div>

              {/* Email */}
              <div className="group">
                <div className="flex items-center space-x-3 mb-2">
                  <div className="p-2 bg-indigo-100 rounded-lg group-hover:bg-indigo-200 transition-colors">
                    <Mail className="w-4 h-4 text-indigo-600" />
                  </div>
                  <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">Email Address</p>
                </div>
                <div className="ml-11">
                  <p className="text-lg text-gray-800">{user?.email || 'Not provided'}</p>
                  {user?.email && (
                    <p className="text-sm text-green-600 mt-1">✓ Verified account</p>
                  )}
                </div>
              </div>

              {/* Role */}
              <div className="group">
                <div className="flex items-center space-x-3 mb-2">
                  <div className="p-2 bg-purple-100 rounded-lg group-hover:bg-purple-200 transition-colors">
                    <Shield className="w-4 h-4 text-purple-600" />
                  </div>
                  <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">Role</p>
                </div>
                <div className="ml-11">
                  <span className={`inline-flex px-3 py-1 rounded-full text-sm font-semibold border ${getRoleBadgeColor(user?.role)}`}>
                    {user?.role || 'User'}
                  </span>
                </div>
              </div>

              {/* Joined Date */}
              <div className="group">
                <div className="flex items-center space-x-3 mb-2">
                  <div className="p-2 bg-green-100 rounded-lg group-hover:bg-green-200 transition-colors">
                    <Calendar className="w-4 h-4 text-green-600" />
                  </div>
                  <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">Member Since</p>
                </div>
                <p className="text-lg text-gray-800 ml-11">
                  {joinedDate}
                </p>
              </div>

              {/* Divider */}
              <div className="border-t border-gray-200 my-6"></div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 ml-11">
                <button className="flex-1 px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all transform hover:scale-105 font-medium shadow-md hover:shadow-lg">
                  Edit Profile
                </button>
                <button className="flex-1 px-6 py-2.5 border-2 border-gray-300 text-gray-700 rounded-lg hover:border-gray-400 hover:bg-gray-50 transition-all font-medium">
                  Change Password
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Additional Info Card */}
        <div className="mt-8 bg-white rounded-xl shadow-md border border-gray-100 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Account Statistics</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <p className="text-2xl font-bold text-blue-600">-</p>
              <p className="text-sm text-gray-600 mt-1">Total Orders</p>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <p className="text-2xl font-bold text-green-600">-</p>
              <p className="text-sm text-gray-600 mt-1">Active Sessions</p>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <p className="text-2xl font-bold text-purple-600">-</p>
              <p className="text-sm text-gray-600 mt-1">Completed Tasks</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}