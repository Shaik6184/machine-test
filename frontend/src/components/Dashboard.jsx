import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { Users, List, Upload, TrendingUp, Plus, FileText } from 'lucide-react';

const Dashboard = () => {
  const [stats, setStats] = useState({
    agents: 0,
    lists: 0,
    totalItems: 0
  });
  const [recentLists, setRecentLists] = useState([]);
  const [agents, setAgents] = useState([]);
  const [assignmentsByAgentId, setAssignmentsByAgentId] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      // Fetch in parallel
      const [agentsResponse, summaryResponse, recentListsResponse] = await Promise.all([
        axios.get('/api/agents'),
        axios.get('/api/lists/summary'),
        axios.get('/api/lists')
      ]);

      const agentsData = agentsResponse.data || [];
      const summaryData = summaryResponse.data || [];
      const totalItems = summaryData.reduce((sum, item) => sum + (item.count || 0), 0);
      const recent = (recentListsResponse.data || []).slice(0, 5);

      const byAgent = {};
      for (const s of summaryData) {
        if (s._id) byAgent[s._id] = s.count || 0;
      }

      setStats({
        agents: agentsData.length,
        lists: summaryData.length,
        totalItems
      });

      setAgents(agentsData);
      setAssignmentsByAgentId(byAgent);
      setRecentLists(recent);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div>
      {/* Page Header */}
      <div className="page-header">
        <h1 className="page-title">Admin Dashboard</h1>
        <p className="page-subtitle">
          Manage your sales agents and their assignments
        </p>
      </div>

      {/* Statistics Cards */}
      <div className="dashboard-grid">
        <div className="stat-card">
          <div className="flex items-center justify-center w-12 h-12 bg-blue-100 rounded-lg mb-4">
            <Users className="w-6 h-6 text-blue-600" />
          </div>
          <div className="stat-number">{stats.agents}</div>
          <div className="stat-label">Total Agents</div>
        </div>

        <div className="stat-card">
          <div className="flex items-center justify-center w-12 h-12 bg-green-100 rounded-lg mb-4">
            <List className="w-6 h-6 text-green-600" />
          </div>
          <div className="stat-number">{stats.lists}</div>
          <div className="stat-label">Lists Uploaded</div>
        </div>

        <div className="stat-card">
          <div className="flex items-center justify-center w-12 h-12 bg-purple-100 rounded-lg mb-4">
            <FileText className="w-6 h-6 text-purple-600" />
          </div>
          <div className="stat-number">{stats.totalItems}</div>
          <div className="stat-label">Total Records</div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Quick Actions</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link
            to="/agents"
            className="flex items-center p-4 border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-colors"
          >
            <div className="flex items-center justify-center w-10 h-10 bg-blue-100 rounded-lg mr-3">
              <Plus className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h3 className="font-medium text-gray-900">Add New Agent</h3>
              <p className="text-sm text-gray-500">Create a new agent account</p>
            </div>
          </Link>

          <Link
            to="/lists"
            className="flex items-center p-4 border border-gray-200 rounded-lg hover:border-green-300 hover:bg-green-50 transition-colors"
          >
            <div className="flex items-center justify-center w-10 h-10 bg-green-100 rounded-lg mr-3">
              <Upload className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <h3 className="font-medium text-gray-900">Upload Lists</h3>
              <p className="text-sm text-gray-500">Upload and distribute CSV/Excel files</p>
            </div>
          </Link>

          <Link
            to="/agents"
            className="flex items-center p-4 border border-gray-200 rounded-lg hover:border-purple-300 hover:bg-purple-50 transition-colors"
          >
            <div className="flex items-center justify-center w-10 h-10 bg-purple-100 rounded-lg mr-3">
              <TrendingUp className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <h3 className="font-medium text-gray-900">Manage Agents</h3>
              <p className="text-sm text-gray-500">View and edit agent information</p>
            </div>
          </Link>
        </div>
      </div>

      {/* Tabs */}
      <div className="dashboard-tabs">
        <button type="button" className="dashboard-tab active">Agent Management</button>
        <Link to="/lists" className="dashboard-tab">Upload & Distribute</Link>
      </div>

      {/* Agent Cards */}
      <div className="agent-grid">
        {agents.length > 0 ? (
          agents.map((agent) => {
            const assigned = assignmentsByAgentId[agent._id] || 0;
            return (
              <div key={agent._id} className="agent-card">
                <div className="agent-card-header">
                  <div className="agent-name">{agent.name}</div>
                  <span className="badge badge-info">active</span>
                </div>
                <div className="agent-meta">
                  <div className="text-sm text-gray-500">{agent.email}</div>
                  <div className="text-sm text-gray-500">{agent.mobile}</div>
                </div>
                <div className="agent-stats">{assigned} assigned records</div>
                <div className="agent-actions">
                  <Link to="/agents" className="btn btn-secondary btn-sm">Edit</Link>
                  <Link to="/agents" className="btn btn-danger btn-sm">Delete</Link>
                </div>
              </div>
            );
          })
        ) : (
          <div className="empty-state">
            <Users className="empty-state-icon mx-auto" />
            <h3 className="empty-state-title">No agents found</h3>
            <p className="empty-state-text">Create agents to start assigning records.</p>
            <Link to="/agents" className="btn btn-primary">
              <Plus className="w-4 h-4" />
              Add Agent
            </Link>
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Quick Actions</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link
            to="/agents"
            className="flex items-center p-4 border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-colors"
          >
            <div className="flex items-center justify-center w-10 h-10 bg-blue-100 rounded-lg mr-3">
              <Plus className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h3 className="font-medium text-gray-900">Add New Agent</h3>
              <p className="text-sm text-gray-500">Create a new agent account</p>
            </div>
          </Link>

          <Link
            to="/lists"
            className="flex items-center p-4 border border-gray-200 rounded-lg hover:border-green-300 hover:bg-green-50 transition-colors"
          >
            <div className="flex items-center justify-center w-10 h-10 bg-green-100 rounded-lg mr-3">
              <Upload className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <h3 className="font-medium text-gray-900">Upload Lists</h3>
              <p className="text-sm text-gray-500">Upload and distribute CSV/Excel files</p>
            </div>
          </Link>

          <Link
            to="/agents"
            className="flex items-center p-4 border border-gray-200 rounded-lg hover:border-purple-300 hover:bg-purple-50 transition-colors"
          >
            <div className="flex items-center justify-center w-10 h-10 bg-purple-100 rounded-lg mr-3">
              <TrendingUp className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <h3 className="font-medium text-gray-900">Manage Agents</h3>
              <p className="text-sm text-gray-500">View and edit agent information</p>
            </div>
          </Link>
        </div>
      </div>

      {/* Recent Lists */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Recent Lists</h2>
        </div>
        {recentLists.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>First Name</th>
                  <th>Phone</th>
                  <th>Notes</th>
                  <th>Agent</th>
                  <th>File</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {recentLists.map((list) => (
                  <tr key={list._id}>
                    <td className="font-medium">{list.firstName}</td>
                    <td>{list.phone}</td>
                    <td className="text-gray-600">
                      {list.notes || '-'}
                    </td>
                    <td>
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        {list.agentId?.name || 'Unknown'}
                      </span>
                    </td>
                    <td className="text-sm text-gray-500">
                      {list.fileName}
                    </td>
                    <td className="text-sm text-gray-500">
                      {new Date(list.uploadDate).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state">
            <FileText className="empty-state-icon mx-auto" />
            <h3 className="empty-state-title">No lists uploaded yet</h3>
            <p className="empty-state-text">
              Start by uploading a CSV or Excel file to distribute among your agents.
            </p>
            <Link to="/lists" className="btn btn-primary">
              <Upload className="w-4 h-4" />
              Upload First List
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
