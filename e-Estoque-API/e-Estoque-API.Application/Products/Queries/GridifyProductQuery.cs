using e_Estoque_API.Application.Products.ViewModels;
using e_Estoque_API.Application.Dtos.InputModels;

namespace e_Estoque_API.Application.Products.Queries;

/// <summary>
/// Query para busca de produtos com Gridify
/// Suporta filtros avançados, ordenação e paginação usando sintaxe Gridify
/// </summary>
public class GridifyProductQuery : GridifySearchQuery<ProductViewModel>
{
    /// <summary>
    /// Filtro por ID do produto
    /// </summary>
    public Guid? Id { get; set; }

    /// <summary>
    /// Filtro por nome do produto
    /// Suporta operadores Gridify como: name=*smartphone*, name^=Sam, name$=phone
    /// </summary>
    public string? Name { get; set; }

    /// <summary>
    /// Filtro por descrição do produto
    /// Suporta operadores Gridify como: description=*alta qualidade*, description^=Produto
    /// </summary>
    public string? Description { get; set; }

    /// <summary>
    /// Filtro por descrição curta do produto
    /// Suporta operadores Gridify como: shortDescription=*SMART*
    /// </summary>
    public string? ShortDescription { get; set; }

    /// <summary>
    /// Filtro por preço do produto
    /// Suporta operadores Gridify como: price>100, price<500, price>=100&price<=1000
    /// </summary>
    public decimal? Price { get; set; }

    /// <summary>
    /// Filtro por peso do produto
    /// Suporta operadores Gridify como: weight>0.5, weight<2.0
    /// </summary>
    public decimal? Weight { get; set; }

    /// <summary>
    /// Filtro por altura do produto
    /// Suporta operadores Gridify como: height>10, height<50
    /// </summary>
    public decimal? Height { get; set; }

    /// <summary>
    /// Filtro por comprimento do produto
    /// Suporta operadores Gridify como: length>5, length<30
    /// </summary>
    public decimal? Length { get; set; }

    /// <summary>
    /// Filtro por imagem do produto
    /// Suporta operadores Gridify como: image=*jpg*, image!=null
    /// </summary>
    public string? Image { get; set; }

    /// <summary>
    /// Filtro por ID da categoria
    /// Suporta operadores Gridify como: idCategory=guid-value
    /// </summary>
    public Guid? IdCategory { get; set; }

    /// <summary>
    /// Filtro por ID da empresa
    /// Suporta operadores Gridify como: idCompany=guid-value
    /// </summary>
    public Guid? IdCompany { get; set; }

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