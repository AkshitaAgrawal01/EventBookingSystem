// Pipeline: for each event, count tickets sold (paid) and held (pending), and add up revenue.
// Note: aggregate() does not turn strings into ObjectIds, so eventIds must already be ObjectIds.
const buildStatsPipeline = (eventIds) => [
  { $match: { event: { $in: eventIds }, status: { $in: ["paid", "pending"] } } },
  {
    $group: {
      _id: "$event",
      sold: { $sum: { $cond: [{ $eq: ["$status", "paid"] }, "$quantity", 0] } },
      held: { $sum: { $cond: [{ $eq: ["$status", "pending"] }, "$quantity", 0] } },
      revenue: {
        $sum: {
          $cond: [
            { $eq: ["$status", "paid"] },
            { $multiply: ["$quantity", { $ifNull: ["$unitPrice", 0] }] },
            0,
          ],
        },
      },
      // Paid tickets from before prices were saved on bookings
      unpricedSold: {
        $sum: {
          $cond: [
            { $and: [{ $eq: ["$status", "paid"] }, { $not: [{ $gt: ["$unitPrice", 0] }] }] },
            "$quantity",
            0,
          ],
        },
      },
    },
  },
];

const mergeEventStats = (events, stats) => {
  const byEvent = new Map(stats.map((s) => [String(s._id), s]));

  return events.map((event) => {
    const s = byEvent.get(String(event._id));
    return {
      ...event,
      sold: s ? s.sold : 0,
      held: s ? s.held : 0,
      revenue: s ? s.revenue + s.unpricedSold * event.price : 0,
    };
  });
};

module.exports = { buildStatsPipeline, mergeEventStats };