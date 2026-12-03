package com.bptn.weatherapp.repository;

import java.util.List;
import java.util.Optional;

import com.bptn.weatherapp.jpa.FavouriteCity;
import org.springframework.data.jpa.repository.JpaRepository;

public interface FavouriteCityRepository extends JpaRepository<FavouriteCity, Integer> {
    List<FavouriteCity> findByUser_UserId(Integer userId);

    Optional<FavouriteCity> findByUser_UserIdAndCity_CityId(Integer userId, Integer cityId);

    long countByUser_UserId(Integer userId);
}
