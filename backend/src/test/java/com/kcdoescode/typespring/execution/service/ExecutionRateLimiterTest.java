package com.kcdoescode.typespring.execution.service;

import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import org.junit.jupiter.api.Test;

class ExecutionRateLimiterTest {

    @Test
    void enforcesSlidingWindowPerClientIpAndRecoversAfterOneMinute() {
        MutableClock clock = new MutableClock(Instant.parse("2026-12-15T12:00:00Z"));
        ExecutionRateLimiter limiter = new ExecutionRateLimiter(2, clock);

        assertThatCode(() -> limiter.checkAllowed("203.0.113.10")).doesNotThrowAnyException();
        assertThatCode(() -> limiter.checkAllowed("203.0.113.10")).doesNotThrowAnyException();

        assertThatThrownBy(() -> limiter.checkAllowed("203.0.113.10"))
                .isInstanceOf(RateLimitExceededException.class)
                .hasMessageContaining("maximum 2 code runs per minute");

        // Another IP remains unaffected.
        assertThatCode(() -> limiter.checkAllowed("203.0.113.99")).doesNotThrowAnyException();

        // Advance past the 60-second window.
        clock.advance(Duration.ofSeconds(61));
        assertThatCode(() -> limiter.checkAllowed("203.0.113.10")).doesNotThrowAnyException();
    }

    private static final class MutableClock extends Clock {
        private Instant current;

        private MutableClock(Instant initial) {
            this.current = initial;
        }

        private void advance(Duration duration) {
            this.current = this.current.plus(duration);
        }

        @Override
        public ZoneId getZone() {
            return ZoneId.of("UTC");
        }

        @Override
        public Clock withZone(ZoneId zone) {
            return this;
        }

        @Override
        public Instant instant() {
            return current;
        }
    }
}
