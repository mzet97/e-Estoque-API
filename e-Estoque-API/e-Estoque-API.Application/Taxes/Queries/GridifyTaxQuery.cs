using e_Estoque_API.Application.Taxes.ViewModels;
using e_Estoque_API.Application.Dtos.InputModels;

namespace e_Estoque_API.Application.Taxes.Queries;

/// <summary>
/// Query para busca de impostos com Gridify
/// Suporta filtros avançados, ordenação e paginação usando sintaxe Gridify
/// </summary>
public class GridifyTaxQuery : GridifySearchQuery<TaxViewModel>
{
    /// <summary>
    /// Filtro por ID do imposto
    /// </summary>
    public Guid? Id { get; set; }

    /// <summary>
    /// Filtro por nome do imposto
    /// Suporta operadores Gridify como: name=*ICMS*, name^=IPI, name$=ST
    /// </summary>
    public string? Name { get; set; }

    /// <summary>
    /// Filtro por descrição do imposto
    /// Suporta operadores Gridify como: description=*estadual*, description^=Imposto
    /// </summary>
    public string? Description { get; set; }

    /// <summary>
    /// Filtro por percentual do imposto
    /// Suporta operadores Gridify como: percentage>10, percentage<=25
    /// </summary>
    public decimal? Percentage { get; set; }

    /// <summary>
    /// Filtro por ID da categoria
    /// </summary>
    public Guid? IdCategory { get; set; }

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