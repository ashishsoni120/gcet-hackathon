import { useState, useEffect, useRef } from 'react';
import Layout from '@/components/layout/Layout';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import api from '@/utils/api';

export default function Profile() {
  const { user, updateProfile } = useAuth();
  const { success, error } = useToast();
  const [activeTab, setActiveTab] = useState('profile');
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingPicture, setUploadingPicture] = useState(false);
  const [uploadingDocument, setUploadingDocument] = useState(false);
  const fileInputRef = useRef(null);
  const documentInputRef = useRef(null);
  const [formData, setFormData] = useState({
    phone: '',
    address: ''
  });

  useEffect(() => {
    if (user) {
      setFormData({
        phone: user.profile?.phone || '',
        address: user.profile?.address || ''
      });
    }
  }, [user]);

  const handleSave = async () => {
    setSaving(true);
    const result = await updateProfile(formData);
    setSaving(false);

    if (result.success) {
      success('Profile updated successfully!');
      setIsEditing(false);
    } else {
      error(result.message);
    }
  };

  // Handle profile picture upload
  const handlePictureUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      error('Please select an image file');
      return;
    }

    // Validate file size (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
      error('Image size should be less than 2MB');
      return;
    }

    setUploadingPicture(true);

    // Convert to base64 for demo (in production, use cloud storage)
    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const result = await updateProfile({ profilePicture: event.target.result });
        if (result.success) {
          success('Profile picture updated!');
        } else {
          error(result.message);
        }
      } catch (err) {
        error('Failed to upload picture');
      } finally {
        setUploadingPicture(false);
      }
    };
    reader.readAsDataURL(file);
  };

  // Handle document upload
  const handleDocumentUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      error('Document size should be less than 5MB');
      return;
    }

    setUploadingDocument(true);

    // Convert to base64 for demo (in production, use cloud storage)
    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const response = await api.post('/employee/document', {
          name: file.name,
          data: event.target.result,
          type: file.type
        });
        if (response.data.success) {
          success('Document uploaded successfully!');
          // Refresh user data
          window.location.reload();
        }
      } catch (err) {
        error('Failed to upload document');
      } finally {
        setUploadingDocument(false);
      }
    };
    reader.readAsDataURL(file);
  };

  // Handle document delete
  const handleDeleteDocument = async (docId) => {
    if (!confirm('Are you sure you want to delete this document?')) return;
    
    try {
      const response = await api.delete(`/employee/document/${docId}`);
      if (response.data.success) {
        success('Document deleted');
        window.location.reload();
      }
    } catch (err) {
      error('Failed to delete document');
    }
  };

  const getInitials = (name) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const formatDate = (date) => {
    if (!date) return 'N/A';
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount || 0);
  };

  const calculateNetSalary = () => {
    const salary = user?.profile?.salaryStructure;
    if (!salary) return 0;
    return (salary.baseSalary || 0) + (salary.hra || 0) + (salary.allowances || 0) - (salary.deductions || 0);
  };

  return (
    <Layout title="My Profile">
      <div className="profile-container">
        {/* Profile Header */}
        <div className="profile-header animate-fadeInUp">
          <div className="profile-avatar" onClick={() => fileInputRef.current?.click()} style={{ cursor: 'pointer', position: 'relative' }}>
            {uploadingPicture ? (
              <div className="spinner-small"></div>
            ) : user?.profile?.profilePicture ? (
              <img src={user.profile.profilePicture} alt="Profile" />
            ) : (
              <span>{getInitials(user?.profile?.fullName)}</span>
            )}
            <div className="avatar-overlay">
              <span>📷</span>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handlePictureUpload}
              style={{ display: 'none' }}
            />
          </div>
          <div className="profile-info">
            <h2>{user?.profile?.fullName || 'User'}</h2>
            <p>{user?.profile?.jobDetails?.position || 'Staff'} • {user?.profile?.jobDetails?.department || 'General'}</p>
            <span className={`badge ${user?.role === 'Admin' ? 'badge-primary' : 'badge-success'}`}>
              {user?.role}
            </span>
          </div>
          <div className="profile-meta">
            <div className="meta-item">
              <span className="meta-label">Employee ID</span>
              <span className="meta-value">{user?.employeeId}</span>
            </div>
            <div className="meta-item">
              <span className="meta-label">Joined</span>
              <span className="meta-value">{formatDate(user?.profile?.jobDetails?.joiningDate)}</span>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="profile-tabs animate-fadeInUp stagger-1" style={{ opacity: 0 }}>
          <button
            className={`tab-btn ${activeTab === 'profile' ? 'active' : ''}`}
            onClick={() => setActiveTab('profile')}
          >
            👤 Personal Info
          </button>
          <button
            className={`tab-btn ${activeTab === 'documents' ? 'active' : ''}`}
            onClick={() => setActiveTab('documents')}
          >
            📄 Documents
          </button>
          <button
            className={`tab-btn ${activeTab === 'payroll' ? 'active' : ''}`}
            onClick={() => setActiveTab('payroll')}
          >
            💰 Payroll
          </button>
        </div>

        {/* Tab Content */}
        {activeTab === 'profile' && (
          <div className="card animate-fadeInUp stagger-2" style={{ opacity: 0 }}>
            <div className="card-header">
              <h3 className="card-title">Personal Information</h3>
              {!isEditing ? (
                <button className="btn btn-secondary btn-sm" onClick={() => setIsEditing(true)}>
                  Edit
                </button>
              ) : (
                <div className="flex gap-2">
                  <button className="btn btn-ghost btn-sm" onClick={() => setIsEditing(false)}>
                    Cancel
                  </button>
                  <button className="btn btn-primary btn-sm" onClick={handleSave} disabled={saving}>
                    {saving ? 'Saving...' : 'Save'}
                  </button>
                </div>
              )}
            </div>

            <div className="profile-grid">
              <div className="profile-field">
                <label>Full Name</label>
                <p>{user?.profile?.fullName || 'N/A'}</p>
              </div>

              <div className="profile-field">
                <label>Email</label>
                <p>{user?.email}</p>
              </div>

              <div className="profile-field">
                <label>Phone</label>
                {isEditing ? (
                  <input
                    type="tel"
                    className="form-input"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="Enter phone number"
                  />
                ) : (
                  <p>{user?.profile?.phone || 'Not provided'}</p>
                )}
              </div>

              <div className="profile-field">
                <label>Department</label>
                <p>{user?.profile?.jobDetails?.department || 'N/A'}</p>
              </div>

              <div className="profile-field">
                <label>Position</label>
                <p>{user?.profile?.jobDetails?.position || 'N/A'}</p>
              </div>

              <div className="profile-field">
                <label>Employee ID</label>
                <p>{user?.employeeId}</p>
              </div>

              <div className="profile-field full-width">
                <label>Address</label>
                {isEditing ? (
                  <textarea
                    className="form-input"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    placeholder="Enter your address"
                    rows={3}
                  ></textarea>
                ) : (
                  <p>{user?.profile?.address || 'Not provided'}</p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Documents Tab */}
        {activeTab === 'documents' && (
          <div className="card animate-fadeInUp stagger-2" style={{ opacity: 0 }}>
            <div className="card-header">
              <h3 className="card-title">My Documents</h3>
              <button 
                className="btn btn-primary btn-sm"
                onClick={() => documentInputRef.current?.click()}
                disabled={uploadingDocument}
              >
                {uploadingDocument ? 'Uploading...' : '+ Upload Document'}
              </button>
              <input
                ref={documentInputRef}
                type="file"
                accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                onChange={handleDocumentUpload}
                style={{ display: 'none' }}
              />
            </div>

            <div className="documents-list">
              {user?.profile?.documents?.length > 0 ? (
                user.profile.documents.map((doc, index) => (
                  <div key={doc._id || index} className="document-item">
                    <div className="document-icon">
                      {doc.name?.endsWith('.pdf') ? '📕' : 
                       doc.name?.match(/\.(jpg|jpeg|png)$/i) ? '🖼️' : '📄'}
                    </div>
                    <div className="document-info">
                      <span className="document-name">{doc.name}</span>
                      <span className="document-date">
                        Uploaded {formatDate(doc.uploadedAt)}
                      </span>
                    </div>
                    <div className="document-actions">
                      <a href={doc.url} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm">
                        View
                      </a>
                      <button 
                        className="btn btn-ghost btn-sm"
                        onClick={() => handleDeleteDocument(doc._id)}
                        style={{ color: 'var(--error-500)' }}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="empty-documents">
                  <span className="empty-icon">📂</span>
                  <p>No documents uploaded yet</p>
                  <p className="text-muted">Upload your ID, certificates, or other documents</p>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'payroll' && (
          <div className="card animate-fadeInUp stagger-2" style={{ opacity: 0 }}>
            <div className="card-header">
              <h3 className="card-title">Salary Structure</h3>
              <span className="badge badge-neutral">Read Only</span>
            </div>

            <div className="payroll-grid">
              <div className="payroll-item earnings">
                <div className="payroll-label">Base Salary</div>
                <div className="payroll-value">{formatCurrency(user?.profile?.salaryStructure?.baseSalary)}</div>
              </div>

              <div className="payroll-item earnings">
                <div className="payroll-label">HRA</div>
                <div className="payroll-value">{formatCurrency(user?.profile?.salaryStructure?.hra)}</div>
              </div>

              <div className="payroll-item earnings">
                <div className="payroll-label">Allowances</div>
                <div className="payroll-value">{formatCurrency(user?.profile?.salaryStructure?.allowances)}</div>
              </div>

              <div className="payroll-item deductions">
                <div className="payroll-label">Deductions</div>
                <div className="payroll-value">- {formatCurrency(user?.profile?.salaryStructure?.deductions)}</div>
              </div>
            </div>

            <div className="payroll-total">
              <div className="total-label">Net Salary</div>
              <div className="total-value">{formatCurrency(calculateNetSalary())}</div>
            </div>
          </div>
        )}
      </div>

      <style jsx>{`
        .profile-container {
          max-width: 900px;
          margin: 0 auto;
        }

        .profile-header {
          background: var(--bg-card);
          border-radius: var(--radius-xl);
          padding: 32px;
          display: flex;
          align-items: center;
          gap: 24px;
          margin-bottom: 24px;
          box-shadow: var(--shadow-card);
        }

        .profile-avatar {
          width: 100px;
          height: 100px;
          border-radius: 50%;
          background: var(--ocean-gradient);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 2.5rem;
          font-weight: 700;
          color: white;
          flex-shrink: 0;
          position: relative;
          overflow: hidden;
        }

        .profile-avatar:hover .avatar-overlay {
          opacity: 1;
        }

        .avatar-overlay {
          position: absolute;
          inset: 0;
          background: rgba(0, 0, 0, 0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          opacity: 0;
          transition: opacity 0.2s;
          font-size: 1.5rem;
        }

        .spinner-small {
          width: 24px;
          height: 24px;
          border: 3px solid rgba(255,255,255,0.3);
          border-top-color: white;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .profile-avatar img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          border-radius: 50%;
        }

        .profile-info {
          flex: 1;
        }

        .profile-info h2 {
          font-size: 1.5rem;
          font-weight: 700;
          margin-bottom: 4px;
        }

        .profile-info p {
          color: var(--text-secondary);
          margin-bottom: 8px;
        }

        .profile-meta {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .meta-item {
          text-align: right;
        }

        .meta-label {
          display: block;
          font-size: 0.75rem;
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .meta-value {
          font-weight: 600;
          color: var(--text-primary);
        }

        .profile-tabs {
          display: flex;
          gap: 8px;
          margin-bottom: 24px;
        }

        .tab-btn {
          padding: 12px 24px;
          background: var(--bg-card);
          border: 2px solid var(--gray-200);
          border-radius: var(--radius-md);
          cursor: pointer;
          font-weight: 500;
          font-size: 0.9375rem;
          transition: all var(--transition-base);
          font-family: inherit;
        }

        .tab-btn:hover {
          border-color: var(--primary-300);
        }

        .tab-btn.active {
          background: var(--primary-50);
          border-color: var(--primary-500);
          color: var(--primary-600);
        }

        .profile-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 24px;
        }

        .profile-field {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .profile-field.full-width {
          grid-column: 1 / -1;
        }

        .profile-field label {
          font-size: 0.8125rem;
          font-weight: 600;
          color: var(--text-secondary);
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .profile-field p {
          font-size: 1rem;
          color: var(--text-primary);
        }

        .payroll-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 16px;
          margin-bottom: 24px;
        }

        .payroll-item {
          padding: 20px;
          border-radius: var(--radius-md);
        }

        .payroll-item.earnings {
          background: var(--success-light);
        }

        .payroll-item.deductions {
          background: var(--error-light);
        }

        .payroll-label {
          font-size: 0.875rem;
          color: #374151;
          margin-bottom: 4px;
        }

        .payroll-value {
          font-size: 1.25rem;
          font-weight: 700;
          color: #111827;
        }

        .payroll-total {
          background: var(--ocean-gradient);
          padding: 24px;
          border-radius: var(--radius-lg);
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .total-label {
          font-size: 1.125rem;
          font-weight: 600;
          color: white;
        }

        .total-value {
          font-size: 1.75rem;
          font-weight: 800;
          color: white;
        }

        @media (max-width: 768px) {
          .profile-header {
            flex-direction: column;
            text-align: center;
          }

          .profile-meta {
            flex-direction: row;
            justify-content: center;
          }

          .meta-item {
            text-align: center;
          }

          .profile-grid,
          .payroll-grid {
            grid-template-columns: 1fr;
          }
        }

        /* Documents Tab Styles */
        .documents-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .document-item {
          display: flex;
          align-items: center;
          gap: 16px;
          padding: 16px;
          background: var(--bg-secondary);
          border-radius: var(--radius-md);
          transition: all 0.2s;
        }

        .document-item:hover {
          background: var(--bg-hover);
        }

        .document-icon {
          font-size: 2rem;
          width: 48px;
          height: 48px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: var(--bg-card);
          border-radius: var(--radius-md);
        }

        .document-info {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .document-name {
          font-weight: 600;
          color: var(--text-primary);
        }

        .document-date {
          font-size: 0.8125rem;
          color: var(--text-muted);
        }

        .document-actions {
          display: flex;
          gap: 8px;
        }

        .empty-documents {
          text-align: center;
          padding: 48px 24px;
          color: var(--text-secondary);
        }

        .empty-icon {
          font-size: 3rem;
          display: block;
          margin-bottom: 16px;
        }

        .empty-documents p {
          margin: 4px 0;
        }

        .text-muted {
          color: var(--text-muted);
          font-size: 0.875rem;
        }
      `}</style>
    </Layout>
  );
}
