import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';
import { Pedido } from '../../model/Pedido';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { CarrinhoService } from '../../services/carrinho-service';
import { PecaService } from '../../services/peca-service';
import { TranslateModule } from '@ngx-translate/core';

declare var bootstrap: any;

@Component({
  selector: 'app-carrinho',
  imports: [CommonModule, TranslateModule],
  templateUrl: './carrinho.html',
  styleUrl: './carrinho.scss'
})
export class Carrinho implements OnInit, OnDestroy {

  public pedido!: Pedido;
  public mensagemToast!: string;
  public toastType!: string;
  public vazio!: boolean;
  public toastVisivel: boolean = false;
  private assinatura?: Subscription;

  constructor(private router: Router,
    private carService: CarrinhoService,
    private pecaService: PecaService
  ) { }


  public continuar() {
    this.router.navigate([''])
  }

mostrarToast(mensagem: string, tipo: string) {
  this.mensagemToast = mensagem;
  this.toastType = tipo;
  this.toastVisivel = true;
  setTimeout(() => this.toastVisivel = false, 3500);
}

  ngOnInit(): void {
    // Emite na assinatura e a cada mudança, inclusive as feitas pelo chat.
    this.assinatura = this.carService.getNumberOfItens()
      .subscribe(() => this.carregarPedido());
  }

  ngOnDestroy(): void {
    this.assinatura?.unsubscribe();
  }

  private carregarPedido(): void {
    const pedido = this.carService.lerPedido();
    this.vazio = !pedido || pedido.itensPedido.length === 0;
    if (pedido) {
      this.pedido = pedido;
    }
  }

  public removerItem(indice: number) {
    const removido = this.carService.removerLinha(indice);
    if (removido) {
      this.mostrarToast('Produto removido -> ' + removido.peca.nome, 'warning');
    }
  }

  public efetivar() {
    if (this.pedido.itensPedido.length > 0) {
      this.router.navigate(['efetivarpedido']);
    } else {
      this.router.navigate(['']);
    }

  }
}
