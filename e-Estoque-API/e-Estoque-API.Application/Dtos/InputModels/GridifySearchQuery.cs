using Gridify;
using e_Estoque_API.Core.Models;
using MediatR;

namespace e_Estoque_API.Application.Dtos.InputModels;

/// <summary>
/// Classe base para queries que suportam Gridify
/// </summary>
/// <typeparam name="TResult">Tipo do resultado</typeparam>
public abstract class GridifySearchQuery<TResult> : IGridifyQuery, IRequest<BaseResultList<TResult>>
{
    /// <summary>
    /// Filtros no formato Gridify (ex: "name=*john*,age>18")
    /// </summary>
    public string? Filter { get; set; }

    /// <summary>
    /// Ordenação no formato Gridify (ex: "name asc, age desc")
    /// </summary>
    public string? OrderBy { get; set; }

    /// <summary>
    /// Número da página (começa em 1)
    /// </summary>
    public int Page { get; set; } = 1;

    /// <summary>
    /// Tamanho da página
    /// </summary>
    public int PageSize { get; set; } = 10;
}