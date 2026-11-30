package com.example.demo.web;

import java.time.LocalDate;

public record SurrenderRecordRequest(
        String name,
        String lastName,
        String reason,
        LocalDate surrenderDate
) {
}