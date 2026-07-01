package com.aimanualtester;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;

@SpringBootApplication
@EnableAsync
public class AiManualTesterApplication {
    public static void main(String[] args) {
        SpringApplication.run(AiManualTesterApplication.class, args);
    }
}
