using e_Estoque_API.Application.Sales.ViewModels;
using e_Estoque_API.Application.Dtos.InputModels;

namespace e_Estoque_API.Application.Sales.Queries;

/// <summary>
/// Query para busca de vendas com Gridify
/// Suporta filtros avançados, ordenação e paginação usando sintaxe Gridify
/// </summary>
public class GridifySaleQuery : GridifySearchQuery<SaleViewModel>
{
    /// <summary>
    /// Filtro por ID da venda
    /// </summary>
    public Guid? Id { get; set; }

    /// <summary>
    /// Filtro por ID do cliente
    /// </summary>
    public Guid? IdCustomer { get; set; }

    /// <summary>
    /// Filtro por valor total da venda
    /// Suporta operadores Gridify como: totalValue>100, totalValue<=1000
    /// </summary>
    public decimal? TotalValue { get; set; }

    /// <summary>
    /// Filtro por valor do desconto
    /// Suporta operadores Gridify como: discountValue>0, discountValue<=50
    /// </summary>
    public decimal? DiscountValue { get; set; }

    /// <summary>
    /// Filtro por valor final da venda
    /// Suporta operadores Gridify como: finalValue>50, finalValue<=500
    /// </summary>
    public decimal? FinalValue { get; set; }

    /// <summary>
    /// Filtro por data da venda
    /// Suporta operadores Gridify como: saleDate>2023-01-01, saleDate<2023-12-31
    /// </summary>
    public DateTime? SaleDate { get; set; }

    /// <summary>
    /// Filtro por data de criação
    /// Suporta operadores Gridify como: createdAt>2023-01-01, createdAt<2023-12-31
    /// </summary>
    public DateTime? CreatedAt { get; set; }

    /// <summary>
    /// Filtro por data de atualização
    /// Suporta operadores Gridify como: updatedAt>2023-01-01, updatedAt<2023-12-31
    /// </summary>
    public DateTime? UpdatedAt { get; set; }

    /// <summary>
    /// Filtro por data de exclusão
    /// Suporta operadores Gridify como: deletedAt>2023-01-01, deletedAt<2023-12-31
    /// </summary>
    public DateTime? DeletedAt { get; set; }

    /// <summary>
    /// Filtro por status de exclusão
    /// Suporta operadores Gridify como: isDeleted=true, isDeleted=false
    /// </summary>
    public bool? IsDeleted { get; set; }
}