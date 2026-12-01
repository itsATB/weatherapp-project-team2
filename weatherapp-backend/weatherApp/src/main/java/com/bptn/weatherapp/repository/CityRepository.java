package com.bptn.weatherapp.repository;

import java.util.Optional;

import com.bptn.weatherapp.jpa.City;
import org.springframework.data.jpa.repository.JpaRepository;


public interface CityRepository extends JpaRepository<City, Integer> {

    Optional<City> findByWeatherCityId(Integer weatherCityId);

}
