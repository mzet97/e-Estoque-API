using MediatR;

namespace e_Estoque_API.Application.Sales.Commands;

public class DeleteSaleCommand : IRequest<Unit>
{
    public DeleteSaleCommand(Guid id)
    {
        Id = id;
    }

    public Guid Id { get; set; }
}
