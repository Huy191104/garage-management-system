package com.garage.management.exception;

import com.garage.management.dto.ApiResponse;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;

@RestControllerAdvice
public class GlobalExceptionHandler {


    @ExceptionHandler(RuntimeException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public ApiResponse<String> handleRuntime(RuntimeException ex) {

        return ApiResponse.<String>builder()
                .success(false)
                .message(ex.getMessage())
                .data(null)
                .build();
    }



    @ExceptionHandler(MethodArgumentNotValidException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public ApiResponse<String> handleValidation(
            MethodArgumentNotValidException ex) {


        return ApiResponse.<String>builder()
                .success(false)
                .message("Validation error")
                .data(
                        ex.getBindingResult()
                                .getFieldError()
                                .getDefaultMessage()
                )
                .build();
    }



    @ExceptionHandler(Exception.class)
    @ResponseStatus(HttpStatus.INTERNAL_SERVER_ERROR)
    public ApiResponse<String> handleException(Exception ex) {

        return ApiResponse.<String>builder()
                .success(false)
                .message("Internal server error")
                .data(null)
                .build();
    }

}