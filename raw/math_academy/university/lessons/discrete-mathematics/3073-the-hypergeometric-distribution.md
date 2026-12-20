# The Hypergeometric Distribution

Source: https://www.mathacademy.com/topics/3073?courseId=109
Topic ID: 3073

## Prerequisites

- [Computing Probabilities Using Combinatorics](../../../high-school/traditional/lessons/geometry/132-computing-probabilities-using-combinatorics.md)
- [Probability Mass Functions of Discrete Random Variables](./1290-probability-mass-functions-of-discrete-random-variables.md)

## Lesson

### Introduction

Suppose a bag contains $10$ candies, $4$ of which are blue and $6$ are orange. We randomly select $3$ candies from the bag *without replacement* and count the number of blue candies.

Let's assume we run this experiment and draw the following sequence:

$$



\stackrel{\color{green}{\checkmark}}{\text{blue}},\qquad {\color{black}{\text{orange}}},\qquad \stackrel{\color{green}{\checkmark}}{\text{blue}}



$$

A diagram like the one shown below can help us visualize this process. It helps to imagine the bag containing two distinct sets of candies (blue and orange).

![Instructional graphic](../../../lesson-assets/discrete-mathematics/topic-3073/2117366df56559e8.png)

Let's interpret choosing a blue candy as a "success" and orange as a "failure."

Let the random variable $X$ equal the number of successes (blue candies in the sample). In the example above, we have $X=2.$ The probability $P(X=2)$ is given by the following ratio:

$$



P(X=2)=\frac{\binom{4}{2}\binom{6}{1}}{\binom{10}{3}}



$$

The denominator represents all possible ways to choose $3$ candies from $10,$ while the numerator represents only those cases where exactly $2$ are blue.

To calculate this probability, we proceed as follows:

- **Step 1**. Choose two blue candies and one orange candy in $\binom{4}{2}\binom{6}{1}=36$ ways.

- **Step 2**. There are $\binom{10}{3}=120$ samples of three candies.

- **Step 3**. Divide to get $P(X=2)=\frac{36}{120}=0.3$.

This same reasoning applies in more general situations where we sample without replacement. If we have a population of $N$ objects, where $K$ are "successes," and we randomly draw $n$ objects, then the number of successes follows a so-called **hypergeometric distribution,** and we write

$$



X \sim \text{Hypergeometric}(N, K, n).



$$

In our example, we had

$$



X\sim \text{Hypergeometric}(10, 4, 3),



$$

since there were $N=10$ candies, $K=4$ blue candies (successes), and we were considering samples of size $n=3.$

### Example: Finding a Hypergeometric Probability

#### Question

A jar contains $30$ coins, $18$ of which are quarters, and the rest are dimes. A sample of $9$ coins is drawn. If $X$ represents the number of quarters in the sample, find an expression representing $P (X = 5).$

#### Explanation

The probability that a sample of $9$ coins contains precisely $5$ quarters is given by

$$



P(X=5)=\frac{\binom{18}{5}\binom{12}{4}}{\binom{30}{9}}



$$

Let's calculate the numerator and denominator separately.

- Choose $5$ successes from $18$ and $4$ failures from $12$.

$$



\text{Number of qualifying samples}=\binom{18}{5}\binom{12}{4}.



$$

- The total number of samples is $\binom{30}{9}$.

Therefore,

$$



P(X=5)=\frac{\binom{18}{5}\binom{12}{4}}{\binom{30}{9}}.



$$

### Example: Calculating a Hypergeometric Probability

#### Question

Given that $X \sim \text{Hypergeometric}(12, 7, 5),$ compute $P(X = 3).$ Round your answer to $3$ decimal places.

#### Explanation

A hypergeometric random variable $X \sim \text{Hypergeometric}(N, K, n)$ counts the number of successes in a random sample of size $n,$ drawn without replacement from a population of size $N,$ which contains $K$ items with a successful characteristic.

The probability that a sample of size $5$ contains precisely $3$ successes is given by

$$



P(X=3)=\frac{\binom{7}{3}\binom{5}{2}}{\binom{12}{5}}



$$

Let's calculate the numerator and denominator separately.

- Choose $3$ successes from $7$ and $2$ failures from $5$.

$$



\text{Number of qualifying samples}=\binom{7}{3}\binom{5}{2}.



$$

- The total number of samples is $\binom{12}{5}$.

Therefore,

$$



P(X=3)=\frac{\binom{7}{3}\binom{5}{2}}{\binom{12}{5}}=\frac{35\cdot10}{792}\approx0.442.



$$

### Example: Finding a Hypergeometric Probability Over an Interval

#### Question

If $X \sim \text{Hypergeometric}(16, 7, 5)$ with $X \in \{0,\ldots,5\},$ find $P(X \lt 2)$ rounded to $3$ decimal places.

#### Explanation

A hypergeometric random variable $X \sim \text{Hypergeometric}(N, K, n)$ counts the number of successes in a random sample of size $n,$ drawn without replacement from a population of size $N,$ which contains $K$ items with a successful characteristic.

Firstly, since $X \in \{0,\ldots,5\},$ we have

$$



P(X \lt 2) = P(X \in \left\{ 0,1 \right\}) = P(X = 0) + P(X = 1) .



$$

The probability that a sample of size $5$ contains precisely $x$ successes is given by

$$



P(X=x)=\frac{\binom{7}{x}\binom{9}{5-x}}{\binom{16}{5}}



$$

Note that there are $16-7=9$ failures in the population. Now, let's compute each probability separately.

- For $x = 0$ successes, there are $5-0=5$ failures in the sample.

$$



P(X=0)=\frac{\binom{7}{0}\binom{9}{5}}{\binom{16}{5}}.



$$

- Similarly, for $x = 1$ success, there are $5-1=4$ failures in the sample. So, we get

$$



P(X=1)=\frac{\binom{7}{1}\binom{9}{4}}{\binom{16}{5}}.



$$

Therefore, we have

$$



P(X<2)=\frac{\binom{7}{0}\binom{9}{5}}{\binom{16}{5}}+\frac{\binom{7}{1}\binom{9}{4}}{\binom{16}{5}}=\frac{126+882}{4368}\approx0.231.



$$

rounded to $3$ decimal places.
