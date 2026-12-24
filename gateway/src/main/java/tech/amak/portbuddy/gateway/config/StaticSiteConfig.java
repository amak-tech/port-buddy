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

package tech.amak.portbuddy.gateway.config;

import java.time.Duration;
import java.util.Arrays;
import java.util.Map;

import org.springframework.boot.autoconfigure.web.WebProperties;
import org.springframework.cloud.gateway.filter.GlobalFilter;
import org.springframework.cloud.gateway.route.Route;
import org.springframework.cloud.gateway.support.ServerWebExchangeUtils;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.web.reactive.config.ResourceHandlerRegistry;
import org.springframework.web.reactive.config.WebFluxConfigurer;
import org.springframework.web.reactive.resource.EncodedResourceResolver;

import lombok.RequiredArgsConstructor;

@Configuration
@RequiredArgsConstructor
public class StaticSiteConfig implements WebFluxConfigurer {

    private final WebProperties webProperties;

    @Override
    public void addResourceHandlers(final ResourceHandlerRegistry registry) {
        final var roots = webProperties.getResources().getStaticLocations();
        final var markdown = Map.of("md", MediaType.parseMediaType("text/markdown;charset=UTF-8"));
        registry.addResourceHandler("/*.md").addResourceLocations(roots).setMediaTypes(markdown);
        registry.addResourceHandler("/skills/**")
            .addResourceLocations(Arrays.stream(roots).map(root -> root + "skills/").toArray(String[]::new))
            .setMediaTypes(markdown);
        final var locations = Arrays.stream(roots)
            .map(root -> root + "assets/")
            .toArray(String[]::new);
        // Only Vite's fingerprinted assets are immutable. Resolve against disk after each deployment.
        registry.addResourceHandler("/assets/**")
            .addResourceLocations(locations)
            .setCacheControl(CacheControl.maxAge(Duration.ofDays(365)).cachePublic().immutable())
            .resourceChain(false)
            .addResolver(new EncodedResourceResolver());
    }

    /**
     * Forwarded resources commit before the standard SetResponseHeader post-filter runs.
     */
    @Bean
    public GlobalFilter accountPageRobotsHeader() {
        return (exchange, chain) -> {
            final Route route = exchange.getAttribute(ServerWebExchangeUtils.GATEWAY_ROUTE_ATTR);
            if (route != null && "spa_fallback_route".equals(route.getId())) {
                exchange.getResponse().getHeaders().set("X-Robots-Tag", "noindex");
            }
            return chain.filter(exchange);
        };
    }
}
