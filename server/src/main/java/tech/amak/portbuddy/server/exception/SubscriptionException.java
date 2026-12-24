/*
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

package tech.amak.portbuddy.server.exception;

import lombok.Getter;

/**
 * A subscription restriction with a stable code for CLI clients.
 */
@Getter
public class SubscriptionException extends RuntimeException {

    private final String code;
    private final Integer minimumMonthlyPrice;
    private final Long activeTunnels;
    private final Integer tunnelLimit;

    public SubscriptionException(final String message) {
        this("SUBSCRIPTION_REQUIRED", message);
    }

    public SubscriptionException(final String code, final String message) {
        this(code, message, null);
    }

    /** Includes the minimum monthly cost in whole USD when the feature has a known price. */
    public SubscriptionException(final String code, final String message, final Integer minimumMonthlyPrice) {
        super(message);
        this.code = code;
        this.minimumMonthlyPrice = minimumMonthlyPrice;
        this.activeTunnels = null;
        this.tunnelLimit = null;
    }

    /** Includes pending tunnels in the quota reported to the caller. */
    public SubscriptionException(final long activeTunnels, final int tunnelLimit) {
        super("Tunnel limit reached (%d of %d in use). Stop an unused tunnel or add capacity."
            .formatted(activeTunnels, tunnelLimit));
        this.code = "TUNNEL_LIMIT_REACHED";
        this.activeTunnels = activeTunnels;
        this.tunnelLimit = tunnelLimit;
        this.minimumMonthlyPrice = null;
    }
}
