package com.bptn.weatherapp.repository;

import java.util.List;

import com.bptn.weatherapp.jpa.FavouriteCity;

public interface FavouriteCityRepository {
    List<FavouriteCity> findByUserId(Long userId);

    FavouriteCity findByUserIdAndCityId(Long userId, Long cityId);

    Long countByUserId(Long userId);
}
