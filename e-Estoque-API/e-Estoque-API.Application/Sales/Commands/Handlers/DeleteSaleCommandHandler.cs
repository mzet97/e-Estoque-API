using e_Estoque_API.Application.Extensions;
using e_Estoque_API.Core.Events;
using e_Estoque_API.Core.Exceptions;
using e_Estoque_API.Core.Repositories;
using e_Estoque_API.Infrastructure.MessageBus;
using MediatR;

namespace e_Estoque_API.Application.Sales.Commands.Handlers;

public class DeleteSaleCommandHandler : IRequestHandler<DeleteSaleCommand, Unit>
{
    private readonly ISaleRepository _saleRepository;
    private readonly IMessageBusClient _messageBus;

    public DeleteSaleCommandHandler(
        ISaleRepository saleRepository,
        IMessageBusClient messageBus)
    {
        _saleRepository = saleRepository;
        _messageBus = messageBus;
    }

    public async Task<Unit> Handle(DeleteSaleCommand request, CancellationToken cancellationToken)
    {
        var entity = await _saleRepository.GetByIdAsync(request.Id);

        if (entity == null)
        {
            var notification = new NotificationError("Delete Sale has error", "Delete Sale has error");
            var routingKey = notification.GetType().Name.ToDashCase();

            _messageBus.Publish(notification, routingKey, "notification-service");

            throw new NotFoundException("Sale not found");
        }

        await _saleRepository.DisableAsync(entity.Id);

        return Unit.Value;
    }
}
