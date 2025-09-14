using e_Estoque_API.Application.Companies.Queries;
using e_Estoque_API.Application.Companies.Queries.Handlers;
using e_Estoque_API.Application.Companies.ViewModels;
using e_Estoque_API.Core.Entities;
using e_Estoque_API.Core.Models;
using e_Estoque_API.Core.Repositories;
using e_Estoque_API.Domain.ValueObjects;
using Moq;
using System.Linq.Expressions;

namespace e_Estoque_API.UnitTest.Companies.Queries.Handlers;

public class SearchCompanyQueryHandlerTest : BaseTest
{
    private readonly Mock<ICompanyRepository> _companyRepositoryMock;
    private readonly SearchCompanyQueryHandler _handler;

    public SearchCompanyQueryHandlerTest()
    {
        _companyRepositoryMock = new Mock<ICompanyRepository>();
        _handler = new SearchCompanyQueryHandler(_companyRepositoryMock.Object);
    }

    [Fact]
    public async Task SearchCompanyQueryHandlerSuccess()
    {
        // Arrange
        var companies = new List<Company>
        {
            Company.Create(
                "Company 1",
                "12345678901234",
                "company1@example.com",
                "Description 1",
                "11999999999",
                new CompanyAddress(
                    "Street 1",
                    "123",
                    "Complement 1",
                    "Neighborhood 1",
                    "District 1",
                    "City 1",
                    "Brazil",
                    "12345678",
                    "Latitude 1",
                    "Longitude 1"
                )
            ),
            Company.Create(
                "Company 2",
                "98765432109876",
                "company2@example.com",
                "Description 2",
                "11888888888",
                new CompanyAddress(
                    "Street 2",
                    "456",
                    "Complement 2",
                    "Neighborhood 2",
                    "District 2",
                    "City 2",
                    "Brazil",
                    "87654321",
                    "Latitude 2",
                    "Longitude 2"
                )
            )
        };

        var pagedResult = new PagedResult(1, 1, 10, 2);
        var expectedResult = new BaseResultList<Company>(companies, pagedResult);

        var query = new SearchCompanyQuery
        {
            Name = "Company",
            PageIndex = 1,
            PageSize = 10
        };

        _companyRepositoryMock.Setup(x => x.SearchAsync(
                It.IsAny<Expression<Func<Company, bool>>>(),
                It.IsAny<Func<IQueryable<Company>, IOrderedQueryable<Company>>>(),
                It.IsAny<string>(),
                It.IsAny<int>(),
                It.IsAny<int>()))
            .ReturnsAsync(expectedResult);

        // Act
        var result = await _handler.Handle(query, CancellationToken.None);

        // Assert
        Assert.NotNull(result);
        Assert.NotNull(result.Data);
        Assert.Equal(2, result.Data.Count());
        Assert.Equal("Company 1", result.Data.First().Name);
        Assert.Equal("Company 2", result.Data.Last().Name);
        _companyRepositoryMock.Verify(x => x.SearchAsync(
            It.IsAny<Expression<Func<Company, bool>>>(),
            It.IsAny<Func<IQueryable<Company>, IOrderedQueryable<Company>>>(),
            It.IsAny<string>(),
            It.IsAny<int>(),
            It.IsAny<int>()), Times.Once);
    }

    [Fact]
    public async Task SearchCompanyQueryHandlerWithFilters()
    {
        // Arrange
        var companyId = Guid.NewGuid();
        var company = Company.Create(
            "Specific Company",
            "12345678901234",
            "specific@example.com",
            "Specific Description",
            "11999999999",
            new CompanyAddress(
                "Specific Street",
                "123",
                "Specific Complement",
                "Specific Neighborhood",
                "Specific District",
                "Specific City",
                "Brazil",
                "12345678",
                "Specific Latitude",
                "Specific Longitude"
            )
        );

        var pagedResult = new PagedResult(1, 1, 10, 1);
        var expectedResult = new BaseResultList<Company>(new List<Company> { company }, pagedResult);

        var query = new SearchCompanyQuery
        {
            Id = companyId,
            Name = "Specific Company",
            DocId = "12345678901234",
            Email = "specific@example.com",
            Description = "Specific Description",
            PhoneNumber = "11999999999",
            PageIndex = 1,
            PageSize = 10
        };

        _companyRepositoryMock.Setup(x => x.SearchAsync(
                It.IsAny<Expression<Func<Company, bool>>>(),
                It.IsAny<Func<IQueryable<Company>, IOrderedQueryable<Company>>>(),
                It.IsAny<string>(),
                It.IsAny<int>(),
                It.IsAny<int>()))
            .ReturnsAsync(expectedResult);

        // Act
        var result = await _handler.Handle(query, CancellationToken.None);

        // Assert
        Assert.NotNull(result);
        Assert.NotNull(result.Data);
        Assert.Single(result.Data);
        Assert.Equal("Specific Company", result.Data.First().Name);
        Assert.Equal("specific@example.com", result.Data.First().Email);
        _companyRepositoryMock.Verify(x => x.SearchAsync(
            It.IsAny<Expression<Func<Company, bool>>>(),
            It.IsAny<Func<IQueryable<Company>, IOrderedQueryable<Company>>>(),
            It.IsAny<string>(),
            It.IsAny<int>(),
            It.IsAny<int>()), Times.Once);
    }

    [Fact]
    public async Task SearchCompanyQueryHandlerEmptyResult()
    {
        // Arrange
        var pagedResult = new PagedResult(1, 1, 10, 0);
        var expectedResult = new BaseResultList<Company>(new List<Company>(), pagedResult);

        var query = new SearchCompanyQuery
        {
            Name = "Non-existent Company",
            PageIndex = 1,
            PageSize = 10
        };

        _companyRepositoryMock.Setup(x => x.SearchAsync(
                It.IsAny<Expression<Func<Company, bool>>>(),
                It.IsAny<Func<IQueryable<Company>, IOrderedQueryable<Company>>>(),
                It.IsAny<string>(),
                It.IsAny<int>(),
                It.IsAny<int>()))
            .ReturnsAsync(expectedResult);

        // Act
        var result = await _handler.Handle(query, CancellationToken.None);

        // Assert
        Assert.NotNull(result);
        Assert.NotNull(result.Data);
        Assert.Empty(result.Data);
        Assert.Equal(0, result.PagedResult.RowCount);
        _companyRepositoryMock.Verify(x => x.SearchAsync(
            It.IsAny<Expression<Func<Company, bool>>>(),
            It.IsAny<Func<IQueryable<Company>, IOrderedQueryable<Company>>>(),
            It.IsAny<string>(),
            It.IsAny<int>(),
            It.IsAny<int>()), Times.Once);
    }
}