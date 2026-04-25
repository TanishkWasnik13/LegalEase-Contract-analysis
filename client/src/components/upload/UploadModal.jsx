import { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { useContracts } from '../../context/ContractContext';
import { HiOutlineCloudUpload, HiX, HiOutlineDocumentText } from 'react-icons/hi';
import { formatFileSize } from '../../utils/helpers';

export default function UploadModal() {
  const { uploadModalOpen, setUploadModalOpen, uploadContract } = useContracts();

  const onDrop = useCallback((acceptedFiles) => {
    if (acceptedFiles.length > 0) {
      uploadContract(acceptedFiles[0]);
    }
  }, [uploadContract]);

  const { getRootProps, getInputProps, isDragActive, acceptedFiles } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
    },
    maxFiles: 1,
    maxSize: 10485760, // 10MB
  });

  if (!uploadModalOpen) return null;

  return (
    <div className="modal-overlay" onClick={() => setUploadModalOpen(false)} id="upload-modal">
      <div className="modal upload-modal-content" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3 className="modal-title">Upload Contract</h3>
          <button className="modal-close" onClick={() => setUploadModalOpen(false)} aria-label="Close">
            <HiX size={20} />
          </button>
        </div>

        <div
          {...getRootProps()}
          className={`upload-dropzone ${isDragActive ? 'active' : ''}`}
          id="upload-dropzone"
        >
          <input {...getInputProps()} />
          <div className="upload-icon">
            <HiOutlineCloudUpload />
          </div>
          <div className="upload-text">
            <h4>{isDragActive ? 'Drop your file here' : 'Drag & drop your contract'}</h4>
            <p>or click to browse files</p>
          </div>
          <div className="upload-formats">
            <span className="upload-format-chip">PDF</span>
            <span className="upload-format-chip">DOCX</span>
            <span className="upload-format-chip">Max 10MB</span>
          </div>
        </div>

        {acceptedFiles.length > 0 && (
          <div className="upload-progress">
            <div className="upload-file-card">
              <div className="contract-file-icon">
                <HiOutlineDocumentText />
              </div>
              <div className="upload-file-info">
                <div className="upload-file-name">{acceptedFiles[0].name}</div>
                <div className="upload-file-size">{formatFileSize(acceptedFiles[0].size)}</div>
                <div className="progress-bar" style={{ marginTop: '8px' }}>
                  <div className="progress-fill" style={{ width: '100%' }} />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
