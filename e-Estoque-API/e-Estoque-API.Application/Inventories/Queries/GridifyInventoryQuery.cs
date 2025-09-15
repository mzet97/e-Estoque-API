using e_Estoque_API.Application.Inventories.ViewModels;
using e_Estoque_API.Application.Dtos.InputModels;

namespace e_Estoque_API.Application.Inventories.Queries;

/// <summary>
/// Query para busca de inventários com Gridify
/// Suporta filtros avançados, ordenação e paginação usando sintaxe Gridify
/// </summary>
public class GridifyInventoryQuery : GridifySearchQuery<InventoryViewModel>
{
    /// <summary>
    /// Filtro por ID do inventário
    /// </summary>
    public Guid? Id { get; set; }

    /// <summary>
    /// Filtro por ID do produto
    /// </summary>
    public Guid? IdProduct { get; set; }

    /// <summary>
    /// Filtro por quantidade em estoque
    /// Suporta operadores Gridify como: quantity>10, quantity<=100
    /// </summary>
    public int? Quantity { get; set; }

    /// <summary>
    /// Filtro por quantidade mínima
    /// Suporta operadores Gridify como: minQuantity>=5, minQuantity<20
    /// </summary>
    public int? MinQuantity { get; set; }

    /// <summary>
    /// Filtro por quantidade máxima
    /// Suporta operadores Gridify como: maxQuantity<=1000, maxQuantity>500
    /// </summary>
    public int? MaxQuantity { get; set; }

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