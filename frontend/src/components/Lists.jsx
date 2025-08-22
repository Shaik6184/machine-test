import React, { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { Upload, Search, Filter, Download, Trash2, FileText, Users, BarChart3 } from 'lucide-react';

const Lists = () => {
  const [lists, setLists] = useState([]);
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedAgent, setSelectedAgent] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [summary, setSummary] = useState([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [listsResponse, agentsResponse, summaryResponse] = await Promise.all([
        axios.get('/api/lists'),
        axios.get('/api/agents'),
        axios.get('/api/lists/summary')
      ]);
      
      setLists(listsResponse.data);
      setAgents(agentsResponse.data);
      setSummary(summaryResponse.data);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleFileSelect = (file) => {
    const allowedExtensions = ['.csv', '.xlsx', '.xls'];
    const name = (file.name || '').toLowerCase();
    const hasAllowedExtension = allowedExtensions.some(ext => name.endsWith(ext));

    if (!hasAllowedExtension) {
      toast.error('Invalid file type. Only CSV, XLSX, and XLS files are allowed.');
      return false;
    }
    
    if (file.size > 5 * 1024 * 1024) { // 5MB
      toast.error('File size too large. Maximum size is 5MB.');
      return false;
    }
    
    setSelectedFile(file);
    return true;
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleFileInput = (e) => {
    if (e.target.files && e.target.files[0]) {
      handleFileSelect(e.target.files[0]);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      toast.error('Please select a file to upload');
      return;
    }

    if (agents.length === 0) {
      toast.error('No agents found. Please create agents first.');
      return;
    }

    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
      setUploading(true);
      const response = await axios.post('/api/lists/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      toast.success(response.data.message);
      setSelectedFile(null);
      fetchData();
    } catch (error) {
      const message = error.response?.data?.message || 'Upload failed';
      toast.error(message);
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (listId) => {
    if (window.confirm('Are you sure you want to delete this list item?')) {
      try {
        await axios.delete(`/api/lists/${listId}`);
        toast.success('List item deleted successfully');
        fetchData();
      } catch (error) {
        toast.error('Failed to delete list item');
      }
    }
  };

  const filteredLists = lists.filter(list => {
    const matchesSearch = 
      list.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      list.phone.includes(searchTerm) ||
      list.notes?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesAgent = !selectedAgent || list.agentId?._id === selectedAgent;
    
    return matchesSearch && matchesAgent;
  });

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
        <h1 className="page-title">Manage Lists</h1>
        <p className="page-subtitle">
          Upload CSV/Excel files and distribute lists among agents
        </p>
      </div>

      {/* Upload Section */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Upload Files</h2>
        </div>
        
        <div className="space-y-4">
          <div
            className={`file-upload ${dragActive ? 'dragover' : ''}`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            <input
              type="file"
              accept=".csv,.xlsx,.xls"
              onChange={handleFileInput}
              id="file-upload"
            />
            
            {!selectedFile ? (
              <label htmlFor="file-upload" className="cursor-pointer">
                <Upload className="upload-icon mx-auto" />
                <div className="upload-text">Drop your file here or click to browse</div>
                <div className="upload-hint">
                  Supports CSV, XLSX, and XLS files up to 5MB
                </div>
              </label>
            ) : (
              <div className="text-center">
                <FileText className="upload-icon mx-auto" />
                <div className="upload-text font-medium">{selectedFile.name}</div>
                <div className="upload-hint">
                  {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                </div>
                <button
                  onClick={() => setSelectedFile(null)}
                  className="btn btn-secondary mt-2"
                >
                  Remove File
                </button>
              </div>
            )}
          </div>

          {selectedFile && (
            <div className="text-center">
              <button
                onClick={handleUpload}
                disabled={uploading}
                className="btn btn-primary"
              >
                {uploading ? (
                  <>
                    <div className="spinner w-4 h-4"></div>
                    Uploading...
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4" />
                    Upload and Distribute
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Distribution Summary */}
      {summary.length > 0 && (
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Distribution Summary</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {summary.map((item) => (
              <div key={item._id} className="p-4 border border-gray-200 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-medium text-gray-900">{item.agentName}</h3>
                  <span className="badge badge-info">{item.count} items</span>
                </div>
                <div className="text-sm text-gray-600">
                  <p>Files: {item.files.join(', ')}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Search and Filters */}
      <div className="search-bar">
        <div className="search-input">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search lists..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="form-input pl-10"
            />
          </div>
        </div>
        
        <div className="filter-group">
          <Filter className="w-4 h-4 text-gray-400" />
          <select
            value={selectedAgent}
            onChange={(e) => setSelectedAgent(e.target.value)}
            className="filter-select"
          >
            <option value="">All Agents</option>
            {agents.map(agent => (
              <option key={agent._id} value={agent._id}>
                {agent.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Lists Table */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">All Lists</h2>
        </div>
        {filteredLists.length > 0 ? (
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
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredLists.map((list) => (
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
                    <td>
                      <button
                        onClick={() => handleDelete(list._id)}
                        className="btn btn-danger btn-sm"
                      >
                        <Trash2 className="w-3 h-3" />
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state">
            <FileText className="empty-state-icon mx-auto" />
            <h3 className="empty-state-title">No lists found</h3>
            <p className="empty-state-text">
              {searchTerm || selectedAgent ? 'No lists match your criteria.' : 'Start by uploading a CSV or Excel file.'}
            </p>
            {!searchTerm && !selectedAgent && (
              <button onClick={() => document.getElementById('file-upload').click()} className="btn btn-primary">
                <Upload className="w-4 h-4" />
                Upload First File
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Lists;
