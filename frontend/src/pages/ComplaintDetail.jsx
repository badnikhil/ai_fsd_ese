import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Cpu, Trash2, Edit3, Loader2 } from 'lucide-react';
import api from '../utils/api';

export default function ComplaintDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [aiData, setAiData] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [status, setStatus] = useState('');
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    const fetchComplaint = async () => {
      try {
        const res = await api.get('/complaints');
        const found = res.data.find(c => c._id === id);
        if (found) {
          setComplaint(found);
          setStatus(found.status);
        } else {
          alert('Complaint not found');
          navigate('/dashboard');
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchComplaint();
  }, [id, navigate]);

  const updateStatus = async () => {
    try {
      setUpdating(true);
      await api.put(`/complaints/${id}`, { status });
      const res = await api.get('/complaints');
      const found = res.data.find(c => c._id === id);
      setComplaint(found);
    } catch (err) {
      console.error(err);
      alert('Failed to update status');
    } finally {
      setUpdating(false);
    }
  };

  const deleteComplaint = async () => {
    if (window.confirm('Are you sure you want to delete this complaint?')) {
      try {
        await api.delete(`/complaints/${id}`);
        navigate('/dashboard');
      } catch (err) {
        console.error(err);
        alert('Failed to delete complaint');
      }
    }
  };

  const analyzeWithAI = async () => {
    try {
      setAiLoading(true);
      const res = await api.post('/ai/analyze', {
        description: complaint.description,
        category: complaint.category
      });
      setAiData(res.data);
    } catch (err) {
      console.error(err);
      alert('AI Analysis failed');
    } finally {
      setAiLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />
      </div>
    );
  }

  if (!complaint) return null;

  return (
    <div className="max-w-4xl mx-auto py-6">
      <button onClick={() => navigate(-1)} className="flex items-center text-gray-500 hover:text-blue-600 mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4 mr-2" /> Back to Dashboard
      </button>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-8">
        <div className="p-8">
          <div className="flex justify-between items-start mb-6">
            <div>
              <span className="inline-block bg-blue-100 text-blue-800 text-xs px-3 py-1 rounded-full uppercase font-semibold tracking-wide mb-3">
                {complaint.category}
              </span>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{complaint.title}</h1>
              <p className="text-gray-500 text-sm flex items-center gap-2">
                Reported by <span className="font-medium text-gray-700">{complaint.name}</span> ({complaint.email})
                &bull; {new Date(complaint.createdAt).toLocaleString()}
              </p>
            </div>
            <button onClick={deleteComplaint} className="text-red-500 hover:bg-red-50 p-2 rounded-lg transition-colors">
              <Trash2 className="w-5 h-5" />
            </button>
          </div>

          <div className="bg-gray-50 rounded-xl p-6 mb-8 border border-gray-100">
            <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">Description</h3>
            <p className="text-gray-800 whitespace-pre-wrap">{complaint.description}</p>
            
            <div className="mt-6 pt-6 border-t border-gray-200 grid grid-cols-2 gap-4">
              <div>
                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-1">Location</h3>
                <p className="font-medium text-gray-800">{complaint.location}</p>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-1">Current Status</h3>
                <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${
                  complaint.status === 'Resolved' ? 'bg-green-100 text-green-800' : 
                  complaint.status === 'In Progress' ? 'bg-blue-100 text-blue-800' : 
                  'bg-yellow-100 text-yellow-800'
                }`}>
                  {complaint.status}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col md:flex-row justify-between items-center bg-white p-6 rounded-xl border border-gray-200 shadow-sm gap-4">
            <div className="flex items-center gap-3 w-full md:w-auto">
              <Edit3 className="w-5 h-5 text-gray-400" />
              <select 
                value={status} 
                onChange={(e) => setStatus(e.target.value)}
                className="flex-1 md:w-48 border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
              >
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
              </select>
            </div>
            <button 
              onClick={updateStatus} 
              disabled={updating || status === complaint.status}
              className="w-full md:w-auto bg-gray-800 hover:bg-gray-900 text-white px-6 py-2 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {updating ? 'Updating...' : 'Update Status'}
            </button>
          </div>
        </div>
      </div>

      <div className="bg-gradient-to-br from-indigo-50 to-blue-50 rounded-2xl shadow-sm border border-indigo-100 p-8">
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 text-white p-2 rounded-lg">
              <Cpu className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold text-gray-900">AI Complaint Analysis</h2>
          </div>
          {!aiData && (
            <button 
              onClick={analyzeWithAI} 
              disabled={aiLoading}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2 rounded-lg font-medium transition-colors shadow-sm flex items-center gap-2 disabled:opacity-70"
            >
              {aiLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Run Analysis'}
            </button>
          )}
        </div>

        {aiData ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl p-5 border border-indigo-50 shadow-sm">
              <h3 className="text-sm font-semibold text-indigo-400 uppercase tracking-wider mb-1">Priority Detection</h3>
              <p className={`text-lg font-bold ${
                aiData.priority === 'High' ? 'text-red-600' : 
                aiData.priority === 'Medium' ? 'text-yellow-600' : 'text-green-600'
              }`}>{aiData.priority}</p>
            </div>
            <div className="bg-white rounded-xl p-5 border border-indigo-50 shadow-sm">
              <h3 className="text-sm font-semibold text-indigo-400 uppercase tracking-wider mb-1">Recommended Department</h3>
              <p className="text-lg font-bold text-gray-800">{aiData.department}</p>
            </div>
            <div className="bg-white rounded-xl p-5 border border-indigo-50 shadow-sm md:col-span-2">
              <h3 className="text-sm font-semibold text-indigo-400 uppercase tracking-wider mb-2">Complaint Summary</h3>
              <p className="text-gray-700">{aiData.summary}</p>
            </div>
            <div className="bg-white rounded-xl p-5 border border-indigo-50 shadow-sm md:col-span-2">
              <h3 className="text-sm font-semibold text-indigo-400 uppercase tracking-wider mb-2">Auto-Generated Response</h3>
              <div className="bg-indigo-50 p-4 rounded-lg text-indigo-900 italic border border-indigo-100">
                "{aiData.responseMessage}"
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-8">
            <p className="text-indigo-600/70">Click 'Run Analysis' to let our AI process this complaint, suggest priorities, and generate automated responses.</p>
          </div>
        )}
      </div>
    </div>
  );
}
