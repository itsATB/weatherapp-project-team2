package com.bptn.weatherapp.repository;

import java.util.List;

import com.bptn.weatherapp.jpa.User;
import com.bptn.weatherapp.jpa.Weather;
import org.springframework.data.jpa.repository.JpaRepository;

public interface WeatherRepository extends JpaRepository<Weather, Integer> {

    List<Weather> findFirst10ByUserOrderByWeatherIdDesc(User user);

}
