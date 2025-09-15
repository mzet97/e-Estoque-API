using e_Estoque_API.Application.Companies.ViewModels;
using e_Estoque_API.Application.Dtos.InputModels;

namespace e_Estoque_API.Application.Companies.Queries;

/// <summary>
/// Query para busca de empresas com Gridify
/// Suporta filtros avançados, ordenação e paginação usando sintaxe Gridify
/// </summary>
public class GridifyCompanyQuery : GridifySearchQuery<CompanyViewModel>
{
    /// <summary>
    /// Filtro por ID da empresa
    /// </summary>
    public Guid? Id { get; set; }

    /// <summary>
    /// Filtro por nome da empresa
    /// Suporta operadores Gridify como: name=*empresa*, name^=Emp, name$=SA
    /// </summary>
    public string? Name { get; set; }

    /// <summary>
    /// Filtro por CNPJ da empresa
    /// Suporta operadores Gridify como: cnpj=*12345*, cnpj^=12, cnpj$=001
    /// </summary>
    public string? Cnpj { get; set; }

    /// <summary>
    /// Filtro por email da empresa
    /// Suporta operadores Gridify como: email=*@empresa.com*, email^=contato
    /// </summary>
    public string? Email { get; set; }

    /// <summary>
    /// Filtro por telefone da empresa
    /// Suporta operadores Gridify como: phone=*1234*, phone^=11
    /// </summary>
    public string? Phone { get; set; }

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