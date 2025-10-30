import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Software } from '../config/entity/software/software.entity';
import { Venda } from '../config/entity/venda/venda.entity';
import { Reembolso } from '../config/entity/reembolso/reembolso.entity';
import { UserEntity } from '../config/entity/user/user.entity';

@Injectable()
export class SeedService {
  private readonly logger = new Logger(SeedService.name);

  constructor(
    @InjectRepository(Software) private readonly softwareRepo: Repository<Software>,
    @InjectRepository(Venda) private readonly vendaRepo: Repository<Venda>,
    @InjectRepository(Reembolso) private readonly reembolsoRepo: Repository<Reembolso>,
    @InjectRepository(UserEntity) private readonly userRepo: Repository<UserEntity>,
  ) {}

  async run(full = false) {
    this.logger.log(`Executando seed (full=${full})...`);
    if (full) {
      await this.clear();
    }
    await this.seedUsers();
    await this.seedSoftwares();
    await this.seedVendas();
    await this.seedReembolsos();
    this.logger.log('Seed concluído.');
    return { ok: true };
  }

  private async clear() {
    await this.vendaRepo.delete({});
    await this.reembolsoRepo.delete({});
    await this.softwareRepo.delete({});
    await this.userRepo.delete({});
  }

  private async seedUsers() {
    const count = await this.userRepo.count();
    if (count > 0) return;
    await this.userRepo.save([
      this.userRepo.create({ email: 'admin@engnet.local', password: 'admin' }),
      this.userRepo.create({ email: 'vendas@engnet.local', password: 'vendas' }),
    ]);
  }

  private async seedSoftwares() {
    const existing = await this.softwareRepo.count();
    if (existing > 0) return;
    
    // Criar datas realistas para projetos de desenvolvimento
    const hoje = new Date();
    const mesPassado = new Date(hoje.getFullYear(), hoje.getMonth() - 1, hoje.getDate());
    const doisMesesAtras = new Date(hoje.getFullYear(), hoje.getMonth() - 2, hoje.getDate());
    const tresMesesAtras = new Date(hoje.getFullYear(), hoje.getMonth() - 3, hoje.getDate());
    const proximoMes = new Date(hoje.getFullYear(), hoje.getMonth() + 1, hoje.getDate());
    const doisMesesFrente = new Date(hoje.getFullYear(), hoje.getMonth() + 2, hoje.getDate());
    
    const base: Partial<Software>[] = [
      // Projetos em desenvolvimento
      { 
        nome: 'Sistema ERP Empresarial', 
        versao: '2.1.0', 
        valor: 125000, 
        dataInicio: tresMesesAtras, 
        dataPrevisaoTermino: proximoMes,
        status: 'em_desenvolvimento'
      },
      { 
        nome: 'App Mobile E-commerce', 
        versao: '1.8.5', 
        valor: 85000, 
        dataInicio: doisMesesAtras, 
        dataPrevisaoTermino: doisMesesFrente,
        status: 'em_desenvolvimento'
      },
      { 
        nome: 'Dashboard Analytics Pro', 
        versao: '4.1.3', 
        valor: 65000, 
        dataInicio: mesPassado, 
        dataPrevisaoTermino: proximoMes,
        status: 'concluido'
      },
      
      // Projetos sem previsão de término (em desenvolvimento contínuo)
      { 
        nome: 'Plataforma de Integrações', 
        versao: '3.2.1', 
        valor: 95000, 
        dataInicio: tresMesesAtras, 
        dataPrevisaoTermino: undefined,
        status: 'em_desenvolvimento' 
      },
      { 
        nome: 'API Gateway Central', 
        versao: '1.5.0', 
        valor: 75000, 
        dataInicio: doisMesesAtras, 
        dataPrevisaoTermino: undefined,
        status: 'em_desenvolvimento' 
      },
      
      // Projetos que já passaram do prazo (atrasados)
      { 
        nome: 'Sistema de Backup Automatizado', 
        versao: '2.0.1', 
        valor: 45000, 
        dataInicio: tresMesesAtras, 
        dataPrevisaoTermino: mesPassado,
        status: 'concluido' 
      },
      { 
        nome: 'Portal do Cliente', 
        versao: '1.9.2', 
        valor: 55000, 
        dataInicio: tresMesesAtras, 
        dataPrevisaoTermino: new Date(hoje.getFullYear(), hoje.getMonth() - 1, hoje.getDate() - 5),
        status: 'cancelado' 
      },
      
      // Projetos recém iniciados
      { 
        nome: 'Microserviço de Notificações', 
        versao: '0.8.0', 
        valor: 35000, 
        dataInicio: hoje, 
        dataPrevisaoTermino: doisMesesFrente,
        status: 'em_desenvolvimento' 
      }
    ];
    await this.softwareRepo.save(base.map(d => this.softwareRepo.create(d)));
  }

  private async seedVendas() {
    const existing = await this.vendaRepo.count();
    if (existing > 0) return;
    const hoje = new Date();
    const y = hoje.getFullYear();
    const m = String(hoje.getMonth() + 1).padStart(2, '0');
    const d = String(hoje.getDate()).padStart(2, '0');
    const dataVenda = `${y}-${m}-${d}`; // armazenado como string (coluna date)
    const vendas: Partial<Venda>[] = [
      { cliente: 'TechCorp Ltda', vendedor: 'Ana Silva', dataVenda, software: 'Sistema ERP Empresarial', categoria: 'software', quantidade: 1, valorUnitario: 25000, valorTotal: 25000, formaPagamento: 'transferencia', status: 'finalizada' },
      { cliente: 'StartupXYZ', vendedor: 'Carlos Pereira', dataVenda, software: 'App Mobile E-commerce', categoria: 'software', quantidade: 1, valorUnitario: 15000, valorTotal: 15000, formaPagamento: 'cartao_credito', status: 'ativa' },
      { cliente: 'Indústria ABC', vendedor: 'Mariana Costa', dataVenda, software: 'Dashboard Analytics', categoria: 'software', quantidade: 2, valorUnitario: 9000, valorTotal: 18000, formaPagamento: 'boleto', status: 'finalizada' },
      { cliente: 'Empresa Beta', vendedor: 'João Santos', dataVenda, software: 'Desenvolvimento Custom', categoria: 'servico', quantidade: 40, valorUnitario: 180, valorTotal: 7200, formaPagamento: 'pix', status: 'ativa' },
      { cliente: 'Consultoria Gamma', vendedor: 'Fernanda Lima', dataVenda, software: 'Licença Cloud Hosting', categoria: 'licenca', quantidade: 12, valorUnitario: 99, valorTotal: 1188, formaPagamento: 'cartao_credito', status: 'finalizada' },
      { cliente: 'SmallBiz Inc', vendedor: 'Roberto Alves', dataVenda, software: 'Suporte Premium', categoria: 'servico', quantidade: 6, valorUnitario: 800, valorTotal: 4800, formaPagamento: 'boleto', status: 'cancelada' }
    ];
    await this.vendaRepo.save(vendas.map(v => this.vendaRepo.create(v)));
  }

  private async seedReembolsos() {
    const existing = await this.reembolsoRepo.count();
    if (existing > 0) return;
    const hoje = new Date();
    const y = hoje.getFullYear();
    const m = String(hoje.getMonth() + 1).padStart(2, '0');
    const d = String(hoje.getDate()).padStart(2, '0');
    const data = `${y}-${m}-${d}`;
    const itens: Partial<Reembolso>[] = [
  { membro: 'Ana Silva', tipo: 'membro', dataDespesa: new Date(data), categoria: 'alimentacao', valor: 125.90, descricao: 'Almoço reunião com cliente TechCorp', status: 'pendente' },
  { membro: 'Carlos Pereira', tipo: 'membro', dataDespesa: new Date(data), categoria: 'transporte', valor: 85.50, descricao: 'Uber para apresentação StartupXYZ', status: 'aprovado' },
  { membro: 'Mariana Costa', tipo: 'membro', dataDespesa: new Date(data), categoria: 'hospedagem', valor: 350.00, descricao: 'Hotel conferência de tecnologia', status: 'aprovado' },
  { membro: 'João Santos', tipo: 'membro', dataDespesa: new Date(data), categoria: 'material', valor: 45.80, descricao: 'Materiais escritório para projeto', status: 'rejeitado' },
  { membro: 'Fernanda Lima', tipo: 'membro', dataDespesa: new Date(data), categoria: 'combustivel', valor: 120.00, descricao: 'Combustível visita cliente presencial', status: 'pendente' },
  { membro: 'Roberto Alves', tipo: 'membro', dataDespesa: new Date(data), categoria: 'telefone', valor: 65.90, descricao: 'Ligações internacionais suporte cliente', status: 'aprovado' }
    ];
    await this.reembolsoRepo.save(itens.map(i => this.reembolsoRepo.create(i)));
  }
}
