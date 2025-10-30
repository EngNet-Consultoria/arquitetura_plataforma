const API_BASE_URL = 'http://localhost:3001'; // Porta do backend

export interface Venda {
  id: string;
  cliente: string;
  vendedor: string;
  dataVenda: string;
  software: string;
  categoria: string;
  quantidade: number;
  valorUnitario: number;
  valorTotal: number;
  status: 'ativa' | 'cancelada' | 'finalizada';
  observacoes?: string;
  formaPagamento: string;
  // payment fields
  paymentStatus?: 'pendente' | 'parcial' | 'pago';
  installments?: number;
  installmentsPaid?: number;
  amountPaid?: number;
  numeroParcelas?: number;
  parcelas?: {
    id: number;
    numeroParcela: number;
    valor: number;
    dataVencimento: string;
    status: 'pendente' | 'pago' | 'atrasado';
    dataPagamento?: string;
  }[];
  criadoEm: string;
  atualizadoEm: string;
}

export interface CreateVendaDto {
  cliente: string;
  vendedor: string;
  dataVenda: string;
  software: string;
  categoria: string;
  quantidade: number;
  valorUnitario: number;
  formaPagamento: string;
  observacoes?: string;
  numeroParcelas?: number;
}

export interface UpdateVendaDto extends Partial<CreateVendaDto> {
  status?: 'ativa' | 'cancelada' | 'finalizada';
}

export const vendaApi = {
  // Listar todas as vendas
  async findAll(): Promise<Venda[]> {
    const response = await fetch(`${API_BASE_URL}/vendas`);
    if (!response.ok) {
      throw new Error('Erro ao buscar vendas');
    }
    return response.json();
  },

  // Buscar venda por ID
  async findOne(id: string): Promise<Venda> {
    const response = await fetch(`${API_BASE_URL}/vendas/${id}`);
    if (!response.ok) {
      throw new Error('Erro ao buscar venda');
    }
    return response.json();
  },

  // Criar nova venda
  async create(venda: CreateVendaDto): Promise<Venda> {
    const response = await fetch(`${API_BASE_URL}/vendas`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(venda),
    });
    
    if (!response.ok) {
      throw new Error('Erro ao criar venda');
    }
    return response.json();
  },

  // Atualizar venda
  async update(id: string, venda: UpdateVendaDto): Promise<Venda> {
    const response = await fetch(`${API_BASE_URL}/vendas/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(venda),
    });
    
    if (!response.ok) {
      throw new Error('Erro ao atualizar venda');
    }
    return response.json();
  },

  // Atualizar status da venda
  async updateStatus(id: string, status: 'ativa' | 'cancelada' | 'finalizada'): Promise<Venda> {
    const response = await fetch(`${API_BASE_URL}/vendas/${id}/status`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ status }),
    });
    
    if (!response.ok) {
      throw new Error('Erro ao atualizar status da venda');
    }
    return response.json();
  },

  // Deletar venda
  async delete(id: string): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/vendas/${id}`, {
      method: 'DELETE',
    });
    
    if (!response.ok) {
      throw new Error('Erro ao deletar venda');
    }
  },

  // Atualizar campos de pagamento
  async updatePayment(id: string, payment: { installments?: number; installmentsPaid?: number; amountPaid?: number; paymentStatus?: 'pendente' | 'parcial' | 'pago' }): Promise<Venda> {
    const response = await fetch(`${API_BASE_URL}/vendas/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payment),
    })
    if (!response.ok) throw new Error('Erro ao atualizar pagamento')
    return response.json()
  },

  // Registrar uma parcela paga (chamada POST para backend opcional)
  async registerInstallment(id: string, amount: number): Promise<Venda> {
    const response = await fetch(`${API_BASE_URL}/vendas/${id}/installment`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount }),
    })
    if (!response.ok) throw new Error('Erro ao registrar parcela')
    return response.json()
  }
};