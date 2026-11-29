package com.example.demo.web;

public record StrayReportRequest(
        String location,
        String description,
        String color,
        String photoURL
) {}