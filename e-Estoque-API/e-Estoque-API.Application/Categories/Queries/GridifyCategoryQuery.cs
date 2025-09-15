using e_Estoque_API.Application.Categories.ViewModels;
using e_Estoque_API.Application.Dtos.InputModels;

namespace e_Estoque_API.Application.Categories.Queries;

/// <summary>
/// Query para busca de categorias com Gridify
/// Suporta filtros avançados, ordenação e paginação usando sintaxe Gridify
/// </summary>
public class GridifyCategoryQuery : GridifySearchQuery<CategoryViewModel>
{
    /// <summary>
    /// Filtro por ID da categoria
    /// </summary>
    public Guid? Id { get; set; }

    /// <summary>
    /// Filtro por nome da categoria
    /// Suporta operadores Gridify como: name=*eletrônicos*, name^=Ele, name$=cos
    /// </summary>
    public string? Name { get; set; }

    /// <summary>
    /// Filtro por descrição da categoria
    /// Suporta operadores Gridify como: description=*produtos*, description^=Categoria
    /// </summary>
    public string? Description { get; set; }

    /// <summary>
    /// Filtro por descrição curta da categoria
    /// Suporta operadores Gridify como: shortDescription=*ELET*
    /// </summary>
    public string? ShortDescription { get; set; }

    /// <summary>
    /// Filtro por data de criação
    /// Suporta operadores Gridify como: createdAt>2023-01-01, createdAt<2023-12-31
    /// </summary>
    public DateTime? CreatedAt { get; set; }

    /// <summary>
    /// Filtro por data de atualização
    /// Suporta operadores Gridify como: updatedAt>2023-01-01
    /// </summary>
    public DateTime? UpdatedAt { get; set; }

    /// <summary>
    /// Filtro por data de exclusão (para itens excluídos logicamente)
    /// Suporta operadores Gridify como: deletedAt=null (itens não excluídos)
    /// </summary>
    public DateTime? DeletedAt { get; set; }

    /// <summary>
    /// Filtro por status de exclusão
    /// Suporta operadores Gridify como: isDeleted=false
    /// </summary>
    public bool? IsDeleted { get; set; }
}