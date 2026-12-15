import RestaurantCard from "./RestaurantCard";

export default function RestaurantGrid({
  restaurants,
  favoriteIds,
  onToggleFavorite,
}) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8 mt-8">
      {restaurants.map((restaurant) => (
        <RestaurantCard
          key={restaurant.id}
          restaurant={restaurant}
          isFavorite={favoriteIds.has(restaurant.id)}
          onToggleFavorite={onToggleFavorite}
        />
      ))}
    </div>
  );
}