
package com.bptn.weatherapp.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import com.bptn.weatherapp.jpa.User;
import com.bptn.weatherapp.jpa.Weather;
import com.bptn.weatherapp.exception.domain.UserNotFoundException;
import com.bptn.weatherapp.repository.UserRepository;
import com.bptn.weatherapp.repository.WeatherRepository;

@Service
public class WeatherService {

    @Autowired
    UserRepository userRepository;

    @Autowired
    WeatherRepository weatherRepository;

    public List<Weather> getWeathers() {

        String username = SecurityContextHolder
                .getContext()
                .getAuthentication()
                .getName();

        User user = this.userRepository.findByUsername(username)
                .orElseThrow(() -> new UserNotFoundException(
                        "User not found with username: " + username
                ));

        List<Weather> weathers = this.weatherRepository
                .findFirst10ByUserOrderByWeatherIdDesc(user);


        return weathers;
    }
}
