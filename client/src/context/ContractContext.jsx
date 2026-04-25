import { createContext, useContext, useState, useCallback } from 'react';
import { mockContracts, mockAnalysis } from '../utils/mockData';

const ContractContext = createContext();

export function ContractProvider({ children }) {
  const [contracts, setContracts] = useState(mockContracts);
  const [activeContract, setActiveContract] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);

  const selectContract = useCallback((contractId) => {
    const contract = contracts.find(c => c.id === contractId);
    setActiveContract(contract);
    // Simulate loading analysis
    setLoading(true);
    setTimeout(() => {
      setAnalysis(mockAnalysis);
      setLoading(false);
    }, 1200);
  }, [contracts]);

  const uploadContract = useCallback((file) => {
    setLoading(true);
    // Simulate upload + analysis
    const newContract = {
      id: String(Date.now()),
      fileName: file.name,
      uploadedAt: new Date().toISOString(),
      status: 'analyzing',
      riskScore: null,
      riskLevel: null,
      clauseCount: null,
      fileSize: (file.size / 1024 / 1024).toFixed(1) + ' MB',
      type: 'Unknown',
    };

    setContracts(prev => [newContract, ...prev]);
    setUploadModalOpen(false);

    // Simulate analysis complete
    setTimeout(() => {
      const analyzed = {
        ...newContract,
        status: 'analyzed',
        riskScore: Math.floor(Math.random() * 60) + 30,
        riskLevel: ['low', 'medium', 'high'][Math.floor(Math.random() * 3)],
        clauseCount: Math.floor(Math.random() * 20) + 10,
        type: 'Contract',
      };
      setContracts(prev => prev.map(c => c.id === newContract.id ? analyzed : c));
      setLoading(false);
    }, 3000);
  }, []);

  const deleteContract = useCallback((contractId) => {
    setContracts(prev => prev.filter(c => c.id !== contractId));
    if (activeContract?.id === contractId) {
      setActiveContract(null);
      setAnalysis(null);
    }
  }, [activeContract]);

  return (
    <ContractContext.Provider value={{
      contracts,
      activeContract,
      analysis,
      loading,
      uploadModalOpen,
      setUploadModalOpen,
      selectContract,
      uploadContract,
      deleteContract,
    }}>
      {children}
    </ContractContext.Provider>
  );
}

export function useContracts() {
  const context = useContext(ContractContext);
  if (!context) throw new Error('useContracts must be used within ContractProvider');
  return context;
}

export default ContractContext;
