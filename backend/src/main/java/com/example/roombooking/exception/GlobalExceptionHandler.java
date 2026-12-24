package com.example.roombooking.exception;

import com.example.roombooking.dto.ErrorResponse;
import java.time.Instant;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.HttpRequestMethodNotSupportedException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.servlet.resource.NoResourceFoundException;

@RestControllerAdvice
public class GlobalExceptionHandler {

    private static final Logger LOGGER = LoggerFactory.getLogger(GlobalExceptionHandler.class);

    @ExceptionHandler(BookingConflictException.class)
    public ResponseEntity<ErrorResponse> handleBookingConflict(BookingConflictException exception) {
        return createErrorResponse(
                HttpStatus.CONFLICT,
                "BOOKING_CONFLICT",
                "This room is already booked for some of that time. Please choose another time.");
    }

    @ExceptionHandler(BookingInPastException.class)
    public ResponseEntity<ErrorResponse> handleBookingInPast(BookingInPastException exception) {
        return createErrorResponse(
                HttpStatus.BAD_REQUEST,
                "BOOKING_IN_PAST",
                "That time has already passed. Choose a later start time.");
    }

    @ExceptionHandler(BookingNotFoundException.class)
    public ResponseEntity<ErrorResponse> handleBookingNotFound(BookingNotFoundException exception) {
        return createErrorResponse(
                HttpStatus.NOT_FOUND, "BOOKING_NOT_FOUND", "We could not find that booking.");
    }

    @ExceptionHandler(BookingAlreadyCancelledException.class)
    public ResponseEntity<ErrorResponse> handleBookingAlreadyCancelled(
            BookingAlreadyCancelledException exception) {
        return createErrorResponse(
                HttpStatus.CONFLICT,
                "BOOKING_ALREADY_CANCELLED",
                "This booking is already cancelled.");
    }

    @ExceptionHandler(BookingAlreadyStartedException.class)
    public ResponseEntity<ErrorResponse> handleBookingAlreadyStarted(
            BookingAlreadyStartedException exception) {
        return createErrorResponse(
                HttpStatus.CONFLICT,
                "BOOKING_ALREADY_STARTED",
                "This booking has already started, so it can no longer be cancelled.");
    }

    @ExceptionHandler(InvalidBookingTimeException.class)
    public ResponseEntity<ErrorResponse> handleInvalidBookingTime(
            InvalidBookingTimeException exception) {
        return createErrorResponse(
                HttpStatus.BAD_REQUEST, "INVALID_BOOKING_TIME", exception.getMessage());
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ErrorResponse> handleInvalidField(
            MethodArgumentNotValidException exception) {
        String firstFieldMessage = exception.getFieldErrors().getFirst().getDefaultMessage();
        return createErrorResponse(HttpStatus.BAD_REQUEST, "INVALID_REQUEST", firstFieldMessage);
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<ErrorResponse> handleUnreadableBody(
            HttpMessageNotReadableException exception) {
        return createErrorResponse(
                HttpStatus.BAD_REQUEST,
                "INVALID_REQUEST",
                "Something in the request is not in the right format.");
    }

    @ExceptionHandler(RoomNotFoundException.class)
    public ResponseEntity<ErrorResponse> handleRoomNotFound(RoomNotFoundException exception) {
        return createErrorResponse(
                HttpStatus.NOT_FOUND, "ROOM_NOT_FOUND", "We could not find that room.");
    }

    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    public ResponseEntity<ErrorResponse> handleWrongFormat(
            MethodArgumentTypeMismatchException exception) {
        // An id that is not a number, like /rooms/abc, points to nothing.
        if (exception.getParameter().hasParameterAnnotation(PathVariable.class)) {
            return createNotFoundResponse();
        }
        return createErrorResponse(
                HttpStatus.BAD_REQUEST,
                "INVALID_REQUEST",
                "Something in the request is not in the right format.");
    }

    @ExceptionHandler(NoResourceFoundException.class)
    public ResponseEntity<ErrorResponse> handleUnknownUrl(NoResourceFoundException exception) {
        return createNotFoundResponse();
    }

    @ExceptionHandler(HttpRequestMethodNotSupportedException.class)
    public ResponseEntity<ErrorResponse> handleWrongMethod(
            HttpRequestMethodNotSupportedException exception) {
        return createErrorResponse(
                HttpStatus.METHOD_NOT_ALLOWED,
                "METHOD_NOT_ALLOWED",
                "That action is not available here.");
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErrorResponse> handleUnexpectedError(Exception exception) {
        // The details go to the log only, because the response is shown to users.
        LOGGER.error("Unexpected error", exception);
        return createErrorResponse(
                HttpStatus.INTERNAL_SERVER_ERROR,
                "INTERNAL_ERROR",
                "Something went wrong. Please try again.");
    }

    private ResponseEntity<ErrorResponse> createNotFoundResponse() {
        return createErrorResponse(
                HttpStatus.NOT_FOUND, "NOT_FOUND", "We could not find what you asked for.");
    }

    private ResponseEntity<ErrorResponse> createErrorResponse(
            HttpStatus status, String code, String message) {
        return ResponseEntity.status(status).body(new ErrorResponse(code, message, Instant.now()));
    }
}
