using e_Estoque_API.Application.Customers.ViewModels;
using e_Estoque_API.Application.Dtos.InputModels;

namespace e_Estoque_API.Application.Customers.Queries;

/// <summary>
/// Query para busca de clientes com Gridify
/// Suporta filtros avançados, ordenação e paginação usando sintaxe Gridify
/// </summary>
public class GridifyCustomerQuery : GridifySearchQuery<CustomerViewModel>
{
    /// <summary>
    /// Filtro por ID do cliente
    /// </summary>
    public Guid? Id { get; set; }

    /// <summary>
    /// Filtro por nome do cliente
    /// Suporta operadores Gridify como: name=*João*, name^=Maria, name$=Silva
    /// </summary>
    public string? Name { get; set; }

    /// <summary>
    /// Filtro por CPF do cliente
    /// Suporta operadores Gridify como: cpf=*123*, cpf^=111, cpf$=001
    /// </summary>
    public string? Cpf { get; set; }

    /// <summary>
    /// Filtro por email do cliente
    /// Suporta operadores Gridify como: email=*@gmail.com*, email^=joao
    /// </summary>
    public string? Email { get; set; }

    /// <summary>
    /// Filtro por telefone do cliente
    /// Suporta operadores Gridify como: phone=*9999*, phone^=11
    /// </summary>
    public string? Phone { get; set; }

    /// <summary>
    /// Filtro por data de nascimento
    /// Suporta operadores Gridify como: birthDate>1990-01-01, birthDate<2000-12-31
    /// </summary>
    public DateTime? BirthDate { get; set; }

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